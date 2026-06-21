import { db } from "./index.js";
import { schema } from "./index.js";
import bcrypt from "bcryptjs";

/**
 * Optional seed script – run with `tsx src/db/seed.ts`
 */
async function seed() {
  const passwordHash = await bcrypt.hash("password123", 10);

  // Upsert demo user
  const existing = db
    .select()
    .from(schema.users)
    .where((u) => u.email.eq("demo@aistudio.dev"))
    .get();

  if (!existing) {
    db.insert(schema.users)
      .values({
        email: "demo@aistudio.dev",
        username: "demo",
        passwordHash,
        displayName: "Demo User",
      })
      .run();
    console.log("✓ Demo user created (demo@aistudio.dev / password123)");
  } else {
    console.log("→ Demo user already exists");
  }
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
