import { Router, Request, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";
import multer from "multer";
import {
  generateImage,
  generateVideo,
  motionTransfer,
  getPredictionStatus,
} from "../services/replicate.js";
import { saveUploadedFile, getFileUrl } from "../services/storage.js";
import { config } from "../config.js";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.maxFileSizeBytes },
});

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const imageGenSchema = z.object({
  prompt: z.string().min(1).max(4096),
  negativePrompt: z.string().max(4096).optional(),
  width: z.number().int().min(256).max(2048).optional(),
  height: z.number().int().min(256).max(2048).optional(),
  numOutputs: z.number().int().min(1).max(4).optional(),
  faceReferenceUrl: z.string().url().optional(),
  influencerId: z.number().optional(),
  projectId: z.number().optional(),
});

const videoGenSchema = z.object({
  prompt: z.string().min(1).max(4096),
  negativePrompt: z.string().max(4096).optional(),
  imageUrl: z.string().url().optional(),
  duration: z.number().min(1).max(30).optional(),
  influencerId: z.number().optional(),
  projectId: z.number().optional(),
});

// ---------------------------------------------------------------------------
// POST /api/generate/image  –  text-to-image with optional face consistency
// ---------------------------------------------------------------------------

router.post(
  "/image",
  authenticate,
  upload.single("faceReference"),
  async (req: Request, res: Response) => {
    try {
      const body = imageGenSchema.parse(req.body);

      let faceReferenceUrl = body.faceReferenceUrl;

      // If a file was uploaded, use it as face reference
      if (req.file) {
        const meta = await saveUploadedFile(req.file, "references");
        faceReferenceUrl = getFileUrl(meta.storagePath);
      }

      // Create generation record
      const generation = db
        .insert(schema.generations)
        .values({
          userId: req.user!.userId,
          projectId: body.projectId ?? null,
          influencerId: body.influencerId ?? null,
          type: "image",
          prompt: body.prompt,
          negativePrompt: body.negativePrompt ?? "",
          status: "queued",
        })
        .returning()
        .get();

      // Launch async generation
      runImageGeneration(generation.id, body, faceReferenceUrl).catch((err) =>
        console.error(`Image gen ${generation.id} failed:`, err)
      );

      res.status(202).json({
        message: "Image generation started",
        generationId: generation.id,
        status: generation.status,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }
      if (err instanceof multer.MulterError) {
        res.status(400).json({ error: `Upload error: ${err.message}` });
        return;
      }
      console.error("Image generation error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// ---------------------------------------------------------------------------
// POST /api/generate/video  –  text-to-video / image-to-video
// ---------------------------------------------------------------------------

router.post(
  "/video",
  authenticate,
  upload.single("referenceImage"),
  async (req: Request, res: Response) => {
    try {
      const body = videoGenSchema.parse(req.body);

      let imageUrl = body.imageUrl;

      if (req.file) {
        const meta = await saveUploadedFile(req.file, "references");
        imageUrl = getFileUrl(meta.storagePath);
      }

      const generation = db
        .insert(schema.generations)
        .values({
          userId: req.user!.userId,
          projectId: body.projectId ?? null,
          influencerId: body.influencerId ?? null,
          type: "video",
          prompt: body.prompt,
          negativePrompt: body.negativePrompt ?? "",
          status: "queued",
        })
        .returning()
        .get();

      runVideoGeneration(generation.id, body, imageUrl).catch((err) =>
        console.error(`Video gen ${generation.id} failed:`, err)
      );

      res.status(202).json({
        message: "Video generation started",
        generationId: generation.id,
        status: generation.status,
      });
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }
      if (err instanceof multer.MulterError) {
        res.status(400).json({ error: `Upload error: ${err.message}` });
        return;
      }
      console.error("Video generation error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// ---------------------------------------------------------------------------
// POST /api/generate/motion  –  motion transfer
// ---------------------------------------------------------------------------

router.post(
  "/motion",
  authenticate,
  upload.fields([
    { name: "sourceVideo", maxCount: 1 },
    { name: "motionReference", maxCount: 1 },
  ]),
  async (req: Request, res: Response) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] } | undefined;

      if (!files?.sourceVideo?.[0] || !files?.motionReference?.[0]) {
        res.status(400).json({ error: "Both sourceVideo and motionReference files are required" });
        return;
      }

      const sourceMeta = await saveUploadedFile(files.sourceVideo[0], "motion");
      const motionMeta = await saveUploadedFile(files.motionReference[0], "motion");

      const sourceUrl = getFileUrl(sourceMeta.storagePath);
      const motionUrl = getFileUrl(motionMeta.storagePath);

      const generation = db
        .insert(schema.generations)
        .values({
          userId: req.user!.userId,
          type: "motion",
          prompt: "Motion transfer",
          status: "queued",
        })
        .returning()
        .get();

      runMotionGeneration(generation.id, sourceUrl, motionUrl).catch((err) =>
        console.error(`Motion gen ${generation.id} failed:`, err)
      );

      res.status(202).json({
        message: "Motion transfer started",
        generationId: generation.id,
        status: generation.status,
      });
    } catch (err) {
      if (err instanceof multer.MulterError) {
        res.status(400).json({ error: `Upload error: ${err.message}` });
        return;
      }
      console.error("Motion transfer error:", err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// ---------------------------------------------------------------------------
// GET /api/generate/:id/status  –  check generation status
// ---------------------------------------------------------------------------

router.get("/:id/status", authenticate, async (req: Request, res: Response) => {
  try {
    const generationId = parseInt(req.params.id ?? "", 10);
    if (Number.isNaN(generationId)) {
      res.status(400).json({ error: "Invalid generation ID" });
      return;
    }

    const generation = db
      .select()
      .from(schema.generations)
      .where(eq(schema.generations.id, generationId))
      .get();

    if (!generation) {
      res.status(404).json({ error: "Generation not found" });
      return;
    }

    // Verify ownership
    if (generation.userId !== req.user!.userId) {
      res.status(403).json({ error: "Access denied" });
      return;
    }

    // If it's still processing and has an external ID, poll Replicate for latest status
    if (
      (generation.status === "queued" || generation.status === "processing") &&
      generation.externalId
    ) {
      try {
        const external = await getPredictionStatus(generation.externalId);
        if (external.status === "succeeded") {
          const outputUrl = Array.isArray(external.output)
            ? external.output[0]
            : external.output;

          db.update(schema.generations)
            .set({
              status: "completed",
              resultUrl: outputUrl ?? undefined,
              completedAt: new Date().toISOString(),
            })
            .where(eq(schema.generations.id, generationId))
            .run();

          generation.status = "completed";
          generation.resultUrl = outputUrl ?? undefined;
        } else if (external.status === "failed") {
          db.update(schema.generations)
            .set({
              status: "failed",
              errorMessage: external.error ?? "Generation failed",
              completedAt: new Date().toISOString(),
            })
            .where(eq(schema.generations.id, generationId))
            .run();

          generation.status = "failed";
          generation.errorMessage = external.error;
        }
        // else still processing – return current DB state
      } catch {
        // Replicate API error – just return DB status
      }
    }

    res.json({ generation });
  } catch (err) {
    console.error("Status check error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// Internal runners
// ---------------------------------------------------------------------------

async function runImageGeneration(
  generationId: number,
  options: z.infer<typeof imageGenSchema>,
  faceReferenceUrl?: string
): Promise<void> {
  try {
    db.update(schema.generations)
      .set({ status: "processing" })
      .where(eq(schema.generations.id, generationId))
      .run();

    const result = await generateImage({
      prompt: options.prompt,
      negativePrompt: options.negativePrompt,
      width: options.width,
      height: options.height,
      numOutputs: options.numOutputs,
      faceReferenceUrl,
    });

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

async function runVideoGeneration(
  generationId: number,
  options: z.infer<typeof videoGenSchema>,
  imageUrl?: string
): Promise<void> {
  try {
    db.update(schema.generations)
      .set({ status: "processing" })
      .where(eq(schema.generations.id, generationId))
      .run();

    const result = await generateVideo({
      prompt: options.prompt,
      negativePrompt: options.negativePrompt,
      imageUrl,
      duration: options.duration,
    });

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

async function runMotionGeneration(
  generationId: number,
  sourceVideoUrl: string,
  motionReferenceUrl: string
): Promise<void> {
  try {
    db.update(schema.generations)
      .set({ status: "processing" })
      .where(eq(schema.generations.id, generationId))
      .run();

    const result = await motionTransfer({
      sourceVideoUrl,
      motionReferenceUrl,
    });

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
          errorMessage: result.error ?? "Motion transfer failed",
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
