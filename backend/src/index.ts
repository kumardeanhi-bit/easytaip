import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { config } from "./config.js";
import { db, schema } from "./db/index.js";

// Routes
import authRoutes from "./routes/auth.js";
import projectRoutes from "./routes/project.js";
import influencerRoutes from "./routes/influencer.js";
import generationRoutes from "./routes/generation.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Create and configure the Express application.
 * Used by both:
 *   - Local dev (./src/index.ts listens on a port)
 *   - Vercel   (./api/index.ts exports as serverless function)
 */
export async function createServer() {
  const app = express();

  // ---------------------------------------------------------------------------
  // Middleware
  // ---------------------------------------------------------------------------

  app.use(
    cors({
      origin: config.nodeEnv === "production" ? process.env.CORS_ORIGIN : "*",
      methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
      allowedHeaders: ["Content-Type", "Authorization"],
      credentials: true,
    })
  );

  app.use(express.json({ limit: "10mb" }));
  app.use(express.urlencoded({ extended: true, limit: "10mb" }));

  // Serve uploaded files as static assets (local dev only)
  app.use("/uploads", express.static(path.resolve(config.uploadDir)));

  // ---------------------------------------------------------------------------
  // Health check
  // ---------------------------------------------------------------------------

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  // ---------------------------------------------------------------------------
  // Routes
  // ---------------------------------------------------------------------------

  app.use("/api/auth", authRoutes);
  app.use("/api/projects", projectRoutes);
  app.use("/api/influencer", influencerRoutes);
  app.use("/api/generate", generationRoutes);

  // ---------------------------------------------------------------------------
  // 404 handler
  // ---------------------------------------------------------------------------

  app.use((_req, res) => {
    res.status(404).json({ error: "Not found" });
  });

  // ---------------------------------------------------------------------------
  // Global error handler
  // ---------------------------------------------------------------------------

  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction
    ) => {
      console.error("Unhandled error:", err);
      res.status(500).json({
        error:
          config.nodeEnv === "production"
            ? "Internal server error"
            : err.message,
      });
    }
  );

  return app;
}

// ---------------------------------------------------------------------------
// Start server (local dev only — skipped on Vercel)
// ---------------------------------------------------------------------------
const isVercel = process.env.VERCEL === "1";

if (!isVercel) {
  const app = await createServer();
  app.listen(config.port, () => {
    console.log(`
╔══════════════════════════════════════════════╗
║        AI Studio Backend Server             ║
╠══════════════════════════════════════════════╣
║  Status  : Running                          ║
║  Port    : ${String(config.port).padEnd(33)}║
║  Env     : ${config.nodeEnv.padEnd(33)}║
║  Uploads : ${config.uploadDir.padEnd(33)}║
╚══════════════════════════════════════════════╝
    `);
  });
}
