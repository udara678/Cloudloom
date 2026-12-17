import { copyFileSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";

function run(cmd) {
  console.log(`\n[CLOUDLOOM_BUILD] > ${cmd}`);
  execSync(cmd, { stdio: "inherit", env: process.env });
}

const dbUrl = process.env.DATABASE_URL ?? "";
const isPostgres =
  dbUrl.startsWith("postgres://") || dbUrl.startsWith("postgresql://");

if (isPostgres || process.env.VERCEL) {
  const pgSchema = path.join(process.cwd(), "prisma", "schema.postgresql.prisma");
  const activeSchema = path.join(process.cwd(), "prisma", "schema.prisma");
  console.log("[CLOUDLOOM_BUILD] Switching Prisma schema to PostgreSQL for cloud deployment...");
  copyFileSync(pgSchema, activeSchema);
}

run("npx prisma generate");

if (isPostgres) {
  console.log("[CLOUDLOOM_BUILD] Syncing PostgreSQL schema and running idempotent catalog seed...");
  run("npx prisma db push --skip-generate");
  run("npx tsx prisma/seed.ts");
} else if (process.env.VERCEL) {
  console.warn(
    "[CLOUDLOOM_BUILD] WARNING: DATABASE_URL is not a PostgreSQL URL yet. Connect Prisma Postgres or Neon in Vercel Storage and redeploy."
  );
}

run("npx next build");
