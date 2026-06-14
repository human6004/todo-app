/* Build-time helper for production deploys.
   Local dev uses SQLite; cloud hosts (Render etc.) use PostgreSQL.
   Prisma's datasource provider can't be an env var, so on the production
   build we rewrite it in place. This file is only run in the ephemeral
   build environment — the committed schema.prisma stays on "sqlite". */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const schemaPath = join(here, "..", "prisma", "schema.prisma");

const original = readFileSync(schemaPath, "utf8");
const swapped = original.replace(
  /provider\s*=\s*"sqlite"/,
  'provider = "postgresql"'
);

if (swapped === original) {
  console.log("schema.prisma already targets postgresql (or no sqlite provider found).");
} else {
  writeFileSync(schemaPath, swapped);
  console.log("schema.prisma provider switched to postgresql for this build.");
}
