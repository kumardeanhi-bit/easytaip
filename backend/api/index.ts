/**
 * Vercel Serverless Entry Point
 *
 * Wraps the Express app as a Vercel serverless function.
 * This allows the same Express routes to work on both:
 *   - Local dev:  npx tsx src/index.ts
 *   - Vercel:     serverless function via api/index.ts
 *
 * Usage:
 *   1. Deploy backend as a separate Vercel project
 *   2. Set env vars in Vercel dashboard (REPLICATE_TOKEN, ELEVENLABS_KEY, etc.)
 *   3. Frontend points API calls to this backend's Vercel URL
 */

import { createServer } from "../src/index";

// Vercel serverless handler
export default async function handler(req: any, res: any) {
  const app = await createServer();
  return app(req, res);
}
