import { Router, Request, Response } from "express";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq, and, desc, asc } from "drizzle-orm";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

const createSchema = z.object({
  name: z.string().min(1).max(128),
  description: z.string().max(1024).optional(),
});

const updateSchema = z.object({
  name: z.string().min(1).max(128).optional(),
  description: z.string().max(1024).optional(),
  status: z.enum(["draft", "active", "archived"]).optional(),
});

// ---------------------------------------------------------------------------
// GET /api/projects  –  list user's projects
// ---------------------------------------------------------------------------

router.get("/", authenticate, (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const status = req.query.status as string | undefined;

  const conditions = [eq(schema.projects.userId, userId)];
  if (status && ["draft", "active", "archived"].includes(status)) {
    conditions.push(eq(schema.projects.status, status));
  }

  const projects = db
    .select()
    .from(schema.projects)
    .where(and(...conditions))
    .orderBy(desc(schema.projects.updatedAt))
    .all();

  res.json({ projects });
});

// ---------------------------------------------------------------------------
// GET /api/projects/:id  –  get single project
// ---------------------------------------------------------------------------

router.get("/:id", authenticate, (req: Request, res: Response) => {
  const userId = req.user!.userId;
  const projectId = parseInt(req.params.id ?? "", 10);

  if (Number.isNaN(projectId)) {
    res.status(400).json({ error: "Invalid project ID" });
    return;
  }

  const project = db
    .select()
    .from(schema.projects)
    .where(
      and(eq(schema.projects.id, projectId), eq(schema.projects.userId, userId))
    )
    .get();

  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  res.json({ project });
});

// ---------------------------------------------------------------------------
// POST /api/projects  –  create project
// ---------------------------------------------------------------------------

router.post("/", authenticate, async (req: Request, res: Response) => {
  try {
    const body = createSchema.parse(req.body);

    const result = db
      .insert(schema.projects)
      .values({
        userId: req.user!.userId,
        name: body.name,
        description: body.description ?? "",
      })
      .returning()
      .get();

    res.status(201).json({ project: result });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error("Create project error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// PUT /api/projects/:id  –  update project
// ---------------------------------------------------------------------------

router.put("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    const projectId = parseInt(req.params.id ?? "", 10);
    if (Number.isNaN(projectId)) {
      res.status(400).json({ error: "Invalid project ID" });
      return;
    }

    const userId = req.user!.userId;

    // Verify ownership
    const existing = db
      .select()
      .from(schema.projects)
      .where(
        and(eq(schema.projects.id, projectId), eq(schema.projects.userId, userId))
      )
      .get();

    if (!existing) {
      res.status(404).json({ error: "Project not found" });
      return;
    }

    const body = updateSchema.parse(req.body);

    const updated = db
      .update(schema.projects)
      .set({
        ...(body.name !== undefined && { name: body.name }),
        ...(body.description !== undefined && { description: body.description }),
        ...(body.status !== undefined && { status: body.status }),
        updatedAt: new Date().toISOString(),
      })
      .where(eq(schema.projects.id, projectId))
      .returning()
      .get();

    res.json({ project: updated });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error("Update project error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// DELETE /api/projects/:id  –  delete project
// ---------------------------------------------------------------------------

router.delete("/:id", authenticate, (req: Request, res: Response) => {
  const projectId = parseInt(req.params.id ?? "", 10);
  if (Number.isNaN(projectId)) {
    res.status(400).json({ error: "Invalid project ID" });
    return;
  }

  const userId = req.user!.userId;

  // Verify ownership
  const existing = db
    .select()
    .from(schema.projects)
    .where(
      and(eq(schema.projects.id, projectId), eq(schema.projects.userId, userId))
    )
    .get();

  if (!existing) {
    res.status(404).json({ error: "Project not found" });
    return;
  }

  db.delete(schema.projects).where(eq(schema.projects.id, projectId)).run();
  res.json({ message: "Project deleted" });
});

export default router;
