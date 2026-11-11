import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// Prisma CLI does not read Next.js env files on its own.
config({ path: [".env.local", ".env"], quiet: true });

// Tooling config, outside the app runtime: the app itself only reads env
// through src/lib/env.ts. `prisma generate` needs no database, so a missing
// URL must not break postinstall. Migrations prefer a direct (unpooled) URL.
const url = process.env.DIRECT_URL || process.env.DATABASE_URL || "";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: { url },
});
