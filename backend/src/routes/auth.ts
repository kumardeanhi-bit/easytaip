import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { db, schema } from "../db/index.js";
import { eq } from "drizzle-orm";
import { config } from "../config.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

// ---------------------------------------------------------------------------
// Validation schemas
// ---------------------------------------------------------------------------

const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  username: z.string().min(3).max(32),
  password: z.string().min(8).max(128),
  displayName: z.string().max(64).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

// ---------------------------------------------------------------------------
// POST /api/auth/register
// ---------------------------------------------------------------------------

router.post("/register", async (req: Request, res: Response) => {
  try {
    const body = registerSchema.parse(req.body);

    // Check duplicate email
    const existingEmail = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, body.email))
      .get();

    if (existingEmail) {
      res.status(409).json({ error: "Email already registered" });
      return;
    }

    // Check duplicate username
    const existingUsername = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.username, body.username))
      .get();

    if (existingUsername) {
      res.status(409).json({ error: "Username already taken" });
      return;
    }

    // Hash password
    const passwordHash = await bcrypt.hash(body.password, 12);

    // Insert user
    const result = db
      .insert(schema.users)
      .values({
        email: body.email,
        username: body.username,
        passwordHash,
        displayName: body.displayName ?? body.username,
      })
      .returning()
      .get();

    // Generate JWT
    const token = jwt.sign(
      { userId: result.id, email: result.email, username: result.username },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.status(201).json({
      token,
      user: {
        id: result.id,
        email: result.email,
        username: result.username,
        displayName: result.displayName,
        avatarUrl: result.avatarUrl,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error("Register error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// POST /api/auth/login
// ---------------------------------------------------------------------------

router.post("/login", async (req: Request, res: Response) => {
  try {
    const body = loginSchema.parse(req.body);

    // Find user by email
    const user = db
      .select()
      .from(schema.users)
      .where(eq(schema.users.email, body.email))
      .get();

    if (!user) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    // Verify password
    const validPassword = await bcrypt.compare(body.password, user.passwordHash);
    if (!validPassword) {
      res.status(401).json({ error: "Invalid email or password" });
      return;
    }

    // Generate JWT
    const token = jwt.sign(
      { userId: user.id, email: user.email, username: user.username },
      config.jwtSecret,
      { expiresIn: config.jwtExpiresIn }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        displayName: user.displayName,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    console.error("Login error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// ---------------------------------------------------------------------------
// GET /api/auth/me  –  get current user from token
// ---------------------------------------------------------------------------

router.get("/me", authenticate, (req: Request, res: Response) => {
  const user = req.user!;

  const record = db
    .select()
    .from(schema.users)
    .where(eq(schema.users.id, user.userId))
    .get();

  if (!record) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  res.json({
    id: record.id,
    email: record.email,
    username: record.username,
    displayName: record.displayName,
    avatarUrl: record.avatarUrl,
    createdAt: record.createdAt,
  });
});

export default router;
