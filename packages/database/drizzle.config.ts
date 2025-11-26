import * as dotenv from "dotenv";
import { defineConfig } from "drizzle-kit";

// Load .env.local from the package directory
dotenv.config({ path: ".env.local" });

export default defineConfig({
  schema: "./src/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
