import { Router, Request, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and, desc } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import multer from "multer";
import { saveUploadedFile, getFileUrl } from "../services/storage.js";
import { generateImage } from "../services/replicate.js";
import { config } from "../config.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSizeBytes },
});

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createSchema = z.object({
  name: z.string().min(1).max(128),
  projectId: z.number().optional(),
  bio: z.string().max(2048).optional(),
  gender: z.enum(["male", "female", "neutral"]).optional(),
  ageRange: z.string().max(32).optional(),
  style: z.string().max(64).optional(),
  faceReferenceUrl: z.string().url().optional(),
});

const generateSchema = z.object({
  prompt: z.string().min(1).max(4096),
  negativePrompt: z.string().max(4096).optional(),
  type: z.enum(["image", "video"]).default("image"),
});

// ---------------------------------------------------------------------------
// POST /api/influencer/create  –  create a new AI influencer
// ---------------------------------------------------------------------------

router.post(
  "/create",
  authenticate,
  upload.single("faceReference"),
  async (req: Request, res: Response) => {
    try {
      const body = createSchema.parse(
        req.body.faceReferenceUrl
          ? req.body
          : { ...req.body, projectId: req.body.projectId ? parseInt(req.body.projectId, 10) : undefined }
      );

      let faceReferenceUrl = body.faceReferenceUrl ?? null;

      // If a file was uploaded, save it and use as face reference
      if (req.file) {
        const meta = await saveUploadedFile(req.file, "faces");
        faceReferenceUrl = getFileUrl(meta.storagePath);
      }

      const result = db
        .insert(schema.influencers)
        .values({
          userId: req.user!.userId,
          projectId: body.projectId ?? null,
          name: body.name,
          bio: body.bio ?? "",
          gender: body.gender ?? "neutral",
          ageRange: body.ageRange ?? "adult",
          style: body.style ?? "realistic",
          faceReferenceUrl,
        })
        .returning()
        .get();

      res.status(201).json({ influencer: result });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }
      if (err instanceof multer.MulterError) {
        res.status(400).json({ error: `Upload error: ${err.message}` });
        return;
      }
      console.error("Create influencer error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// ---------------------------------------------------------------------------
// GET /api/influencer/:id  –  get influencer details
// ---------------------------------------------------------------------------

router.get("/:id", authenticate, (req: Request, res: Response) => {
  const influencerId = parseInt(req.params.id ?? "", 10);
  if (Number.isNaN(influencerId)) {
    res.status(400).json({ error: "Invalid influencer ID" });
    return;
  }

  const influencer = db
    .select()
    .from(schema.influencers)
    .where(
      and(
        eq(schema.influencers.id, influencerId),
        eq(schema.influencers.userId, req.user!.userId)
      )
    )
    .get();

  if (!influencer) {
    res.status(404).json({ error: "Influencer not found" });
    return;
  }

  // Also fetch related generations
  const recentGenerations = db
    .select()
    .from(schema.generations)
    .where(eq(schema.generations.influencerId, influencerId))
    .orderBy(desc(schema.generations.createdAt))
    .limit(20)
    .all();

  res.json({ influencer, recentGenerations });
});

// ---------------------------------------------------------------------------
// POST /api/influencer/:id/generate  –  generate content for this influencer
// ---------------------------------------------------------------------------

router.post("/:id/generate", authenticate, async (req: Request, res: Response) => {
  try {
    const influencerId = parseInt(req.params.id ?? "", 10);
    if (Number.isNaN(influencerId)) {
      res.status(400).json({ error: "Invalid influencer ID" });
      return;
    }

    const userId = req.user!.userId;

    // Find influencer
    const influencer = db
      .select()
      .from(schema.influencers)
      .where(
        and(eq(schema.influencers.id, influencerId), eq(schema.influencers.userId, userId))
      )
      .get();

    if (!influencer) {
      res.status(404).json({ error: "Influencer not found" });
      return;
    }

    const body = generateSchema.parse(req.body);

    // Create generation record
    const generation = db
      .insert(schema.generations)
      .values({
        userId,
        influencerId,
        projectId: influencer.projectId,
        type: body.type,
        prompt: body.prompt,
        negativePrompt: body.negativePrompt ?? "",
        status: "queued",
      })
      .returning()
      .get();

    // Launch async generation (don't await – respond quickly)
    runGeneration(generation.id, body, influencer.faceReferenceUrl ?? undefined).catch(
      (err) => console.error(`Generation ${generation.id} failed:`, err)
    );

    res.status(202).json({
      message: "Generation started",
      generationId: generation.id,
      status: generation.status,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error("Generate error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// Internal: runs the actual generation and updates the DB record
// ---------------------------------------------------------------------------

async function runGeneration(
  generationId: number,
  options: z.infer<typeof generateSchema>,
  faceReferenceUrl?: string
): Promise<void> {
  try {
    // Mark as processing
    db.update(schema.generations)
      .set({ status: "processing" })
      .where(eq(schema.generations.id, generationId))
      .run();

    let result;

    if (options.type === "image") {
      result = await generateImage({
        prompt: options.prompt,
        negativePrompt: options.negativePrompt,
        faceReferenceUrl,
        width: 1024,
        height: 1024,
      });
    } else {
      // Video generation – include face reference as starting image if available
      result = await (await import("../services/replicate.js")).generateVideo({
        prompt: options.prompt,
        negativePrompt: options.negativePrompt,
        imageUrl: faceReferenceUrl,
        duration: 5,
      });
    }

    if (result.status === "succeeded") {
      const outputUrl = Array.isArray(result.output) ? result.output[0] : result.output;

      db.update(schema.generations)
        .set({
          status: "completed",
          resultUrl: outputUrl ?? undefined,
          externalId: result.id,
          completedAt: new Date().toISOString(),
        })
        .where(eq(schema.generations.id, generationId))
        .run();
    } else {
      db.update(schema.generations)
        .set({
          status: "failed",
          errorMessage: result.error ?? "Generation failed",
          externalId: result.id,
          completedAt: new Date().toISOString(),
        })
        .where(eq(schema.generations.id, generationId))
        .run();
    }
  } catch (err) {
    db.update(schema.generations)
      .set({
        status: "failed",
        errorMessage: err instanceof Error ? err.message : "Unknown error",
        completedAt: new Date().toISOString(),
      })
      .where(eq(schema.generations.id, generationId))
      .run();
  }
}

export default router;
