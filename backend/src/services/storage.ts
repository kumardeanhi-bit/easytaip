import fs from "fs/promises";
import path from "path";
import sharp from "sharp";
import { config } from "../config.js";

// Use crypto.randomUUID instead of uuid dependency to keep deps minimal
function generateId(): string {
  // 32-char hex
  const chars = "abcdef0123456789";
  let id = "";
  for (let i = 0; i < 32; i++) {
    id += chars[Math.floor(Math.random() * 16)];
  }
  return id;
}

const ID = () => generateId();

export type FileMeta = {
  originalName: string;
  storagePath: string;
  mimeType: string;
  sizeBytes: number;
  width: number | null;
  height: number | null;
};

/**
 * Ensure a subdirectory of the upload dir exists and return its path.
 */
async function ensureDir(subdir: string): Promise<string> {
  const dir = path.join(config.uploadDir, subdir);
  await fs.mkdir(dir, { recursive: true });
  return dir;
}

/**
 * Save a file buffer to local storage.
 */
export async function saveFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  subdir = "general"
): Promise<FileMeta> {
  const dir = await ensureDir(subdir);
  const ext = path.extname(originalName) || ".bin";
  const filename = `${ID()}${ext}`;
  const storagePath = path.join(dir, filename);

  await fs.writeFile(storagePath, buffer);

  const stat = await fs.stat(storagePath);

  // Try to extract dimensions for images
  let width: number | null = null;
  let height: number | null = null;

  if (mimeType.startsWith("image/")) {
    try {
      const meta = await sharp(buffer).metadata();
      width = meta.width ?? null;
      height = meta.height ?? null;
    } catch {
      // not a sharp-compatible image
    }
  }

  return {
    originalName,
    storagePath,
    mimeType,
    sizeBytes: stat.size,
    width,
    height,
  };
}

/**
 * Save a multer file.
 */
export async function saveUploadedFile(
  file: Express.Multer.File,
  subdir = "general"
): Promise<FileMeta> {
  return saveFile(file.buffer, file.originalname, file.mimetype, subdir);
}

/**
 * Read a file from storage by its absolute path.
 */
export async function readFile(storagePath: string): Promise<Buffer> {
  return fs.readFile(storagePath);
}

/**
 * Delete a file from storage.
 */
export async function deleteFile(storagePath: string): Promise<void> {
  try {
    await fs.unlink(storagePath);
  } catch {
    // file already gone – ignore
  }
}

/**
 * Generate a thumbnail for an image file.
 */
export async function generateThumbnail(
  storagePath: string,
  maxWidth = 512,
  maxHeight = 512
): Promise<Buffer> {
  return sharp(storagePath)
    .resize(maxWidth, maxHeight, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer();
}

/**
 * Return a relative web URL for a stored file, based on the upload path.
 */
export function getFileUrl(storagePath: string): string {
  // Convert absolute storage path to a URL path relative to upload dir
  const relative = path.relative(config.uploadDir, storagePath);
  return `/uploads/${relative.replace(/\\/g, "/")}`;
}
