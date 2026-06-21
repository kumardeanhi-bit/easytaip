import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";

/* ───── users ───── */
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  displayName: text("display_name").notNull().default(""),
  avatarUrl: text("avatar_url"),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  updatedAt: text("updated_at").notNull().default(sql`(current_timestamp)`),
});

/* ───── projects ───── */
export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  description: text("description").default(""),
  thumbnailUrl: text("thumbnail_url"),
  status: text("status").notNull().default("draft"), // draft | active | archived
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  updatedAt: text("updated_at").notNull().default(sql`(current_timestamp)`),
});

/* ───── influencers ───── */
export const influencers = sqliteTable("influencers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  projectId: integer("project_id").references(() => projects.id, {
    onDelete: "set null",
  }),
  name: text("name").notNull(),
  bio: text("bio").default(""),
  avatarUrl: text("avatar_url"),
  faceReferenceUrl: text("face_reference_url"),
  gender: text("gender").default("neutral"),
  ageRange: text("age_range").default("adult"),
  style: text("style").default("realistic"),
  status: text("status").notNull().default("active"), // active | archived
  metadata: text("metadata").default("{}"), // JSON blob for customisation
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  updatedAt: text("updated_at").notNull().default(sql`(current_timestamp)`),
});

/* ───── generations ───── */
export const generations = sqliteTable("generations", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  projectId: integer("project_id").references(() => projects.id, {
    onDelete: "set null",
  }),
  influencerId: integer("influencer_id").references(() => influencers.id, {
    onDelete: "set null",
  }),
  type: text("type").notNull(), // image | video | motion
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt").default(""),
  status: text("status").notNull().default("queued"), // queued | processing | completed | failed
  resultUrl: text("result_url"),
  thumbnailUrl: text("thumbnail_url"),
  externalId: text("external_id"), // Replicate prediction ID
  errorMessage: text("error_message"),
  metadata: text("metadata").default("{}"),
  durationMs: integer("duration_ms"),
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
  completedAt: text("completed_at"),
});

/* ───── assets ───── */
export const assets = sqliteTable("assets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  generationId: integer("generation_id").references(() => generations.id, {
    onDelete: "set null",
  }),
  originalName: text("original_name").notNull(),
  storagePath: text("storage_path").notNull(),
  mimeType: text("mime_type").notNull(),
  sizeBytes: integer("size_bytes").notNull().default(0),
  width: integer("width"),
  height: integer("height"),
  type: text("type").notNull().default("image"), // image | video | audio | other
  createdAt: text("created_at").notNull().default(sql`(current_timestamp)`),
});
