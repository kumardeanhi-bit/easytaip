import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function envStr(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

function envInt(key: string, fallback: number): number {
  const raw = process.env[key];
  if (raw === undefined) return fallback;
  const n = parseInt(raw, 10);
  return Number.isNaN(n) ? fallback : n;
}

export const config = {
  port: envInt("PORT", 3000),
  nodeEnv: envStr("NODE_ENV", "development"),
  jwtSecret: envStr("JWT_SECRET", "dev-secret-change-in-production"),
  jwtExpiresIn: envStr("JWT_EXPIRES_IN", "7d"),
  replicateApiKey: envStr("REPLICATE_API_KEY", ""),
  openaiApiKey: envStr("OPENAI_API_KEY", ""),
  uploadDir: path.resolve(envStr("UPLOAD_DIR", "./uploads")),
  maxFileSizeMb: envInt("MAX_FILE_SIZE_MB", 50),
  get maxFileSizeBytes(): number {
    return this.maxFileSizeMb * 1024 * 1024;
  },
} as const;

export type Config = typeof config;
