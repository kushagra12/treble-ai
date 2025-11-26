# @repo/database

This package contains the database schema and client configuration for the Treble LLM application, using [Neon](https://neon.tech/) (Serverless Postgres) and [Drizzle ORM](https://orm.drizzle.team/).

## Setup

1. Ensure you have a Neon database project created.
2. Add the connection string to `.env.local` at the **root of the monorepo**:

```env
DATABASE_URL="postgresql://user:password@ep-something.region.aws.neon.tech/neondb?sslmode=require"
```

**Important**: This package loads environment variables from the root `.env.local` file. The `drizzle.config.ts` is configured to look for the `.env.local` file at the monorepo root (`../../.env.local`).

### Environment Variable Loading

- **Drizzle commands** (generate, migrate, push, studio): Load from root `.env.local` via `drizzle.config.ts`
- **Next.js apps**: Load from their own `.env.local` file in `apps/web/.env.local`
- **Turborepo**: Environment variables are declared in `turbo.json` under `globalEnv` and task-specific `env` fields

## Scripts

- `bun run generate`: Generate SQL migration files based on schema changes.
- `bun run migrate`: Apply migration files to the database.
- `bun run push`: Push schema changes directly to the database (useful for prototyping, avoids creating migration files).
- `bun run studio`: Open Drizzle Studio to inspect and manage your data visually.

## Usage

Import the database client and schema definitions in your applications:

```typescript
import { db } from "@repo/database";
import { users } from "@repo/database/schema";

// Example query
const allUsers = await db.select().from(users);
```

## Schema

The schema is defined in `src/schema.ts`. When you modify this file, remember to run `bun run generate` to create the corresponding migration files.