import { defineConfig } from "@neon/config/v1";

/**
 * ParkFlow uses Neon Lakebase Postgres only (Prisma).
 * Auth / Data API / Functions / Object Storage / AI Gateway are not wired yet.
 */
export default defineConfig({
  // Lakebase Postgres is always on; no extra services required for this POC.
});
