# Environment Variables Guide

This guide explains how environment variables are managed in this turborepo monorepo.

## Quick Start

1. Copy `.env.example` to `.env.local` in both locations:
   ```bash
   cp .env.example .env.local
   cp apps/web/.env.example apps/web/.env.local
   ```

2. Fill in your actual values in both `.env.local` files

## Environment Variable Locations

### Root `.env.local`
Location: `/treble-llm/.env.local`

**Used by:**
- Database package (Drizzle commands: generate, migrate, push, studio)
- Any package scripts that run from the monorepo root

**Contains:**
```env
DATABASE_URL=postgresql://...
NEXT_PUBLIC_STACK_PROJECT_ID=...
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=...
STACK_SECRET_SERVER_KEY=...
```

### Web App `.env.local`
Location: `/apps/web/.env.local`

**Used by:**
- Next.js application (dev, build, start)
- Next.js automatically loads this file

**Contains:** Same variables as root (they're duplicated for Next.js to find)

## How Environment Variables Work

### 1. Turborepo Configuration (`turbo.json`)

All environment variables are declared in `turbo.json` to ensure Turborepo:
- Knows which env vars affect builds (for caching)
- Passes env vars to child processes
- Includes env vars in the dependency graph

```json
{
  "globalEnv": [
    "DATABASE_URL",
    "NEXT_PUBLIC_STACK_PROJECT_ID",
    "NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY",
    "STACK_SECRET_SERVER_KEY"
  ],
  "tasks": {
    "build": {
      "env": ["DATABASE_URL", ...]
    }
  }
}
```

### 2. Next.js (Web App)

Next.js automatically loads environment variables from:
1. `.env.local` (local overrides, gitignored)
2. `.env` (defaults, can be committed)

Variables prefixed with `NEXT_PUBLIC_` are exposed to the browser.

### 3. Database Package

The database package uses `dotenv` to load variables for Drizzle commands:
- `drizzle.config.ts` loads from `../../.env.local` (root)
- This works when running commands like `bun run generate`

When the database is imported by Next.js, it uses Next.js's environment variables.

## Environment Variables Reference

### Stack Auth Variables

Get these from [Stack Auth Dashboard](https://app.stack-auth.com/)

| Variable | Description | Exposed to Browser? |
|----------|-------------|---------------------|
| `NEXT_PUBLIC_STACK_PROJECT_ID` | Your Stack Auth project ID | ✅ Yes |
| `NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY` | Public API key for client-side auth | ✅ Yes |
| `STACK_SECRET_SERVER_KEY` | Secret key for server-side operations | ❌ No (server-only) |

### Database Variables

| Variable | Description | Exposed to Browser? |
|----------|-------------|---------------------|
| `DATABASE_URL` | PostgreSQL connection string (Neon) | ❌ No (server-only) |

## Testing Environment Variables

### Test Database Package
```bash
cd packages/database
bun run generate
# Should successfully connect to the database
```

### Test Next.js App
```bash
cd apps/web
bun run dev
# Check browser console for NEXT_PUBLIC_ variables
# Check server logs for DATABASE_URL connection
```

### Verify Turborepo Configuration
```bash
bun run build
# Turborepo should properly invalidate cache when env vars change
```

## Common Issues & Solutions

### Issue: "DATABASE_URL is not defined"

**Solution:** Ensure `.env.local` exists at the root with `DATABASE_URL` set

```bash
# Check if file exists
ls -la .env.local

# Verify DATABASE_URL is set
grep DATABASE_URL .env.local
```

### Issue: Stack Auth not working in Next.js

**Solution:** Ensure `apps/web/.env.local` has all Stack Auth variables

```bash
# Check if file exists
ls -la apps/web/.env.local

# Verify all Stack variables are set
grep STACK apps/web/.env.local
```

### Issue: Turborepo cache not invalidating when env changes

**Solution:** Ensure variables are declared in `turbo.json`:
- Add to `globalEnv` array
- Add to relevant task `env` arrays

## Best Practices

1. **Never commit `.env.local`** - It's gitignored by default
2. **Keep `.env.example` updated** - Document all required variables
3. **Use `NEXT_PUBLIC_` prefix** - Only for variables that must be exposed to the browser
4. **Sync env files** - Keep root and web `.env.local` in sync
5. **Declare in turbo.json** - Always declare env vars used in build/dev tasks

## Adding New Environment Variables

1. Add to root `.env.local`
2. Add to `apps/web/.env.local`
3. Add to both `.env.example` files
4. Add to `turbo.json` `globalEnv` array
5. Add to relevant task `env` arrays in `turbo.json`
6. Document in this file

## File Structure

```
treble-llm/
├── .env.local              # Root env file (gitignored)
├── .env.example            # Root env template
├── turbo.json              # Turborepo config with env declarations
├── apps/
│   └── web/
│       ├── .env.local      # Next.js env file (gitignored)
│       └── .env.example    # Next.js env template
└── packages/
    └── database/
        └── drizzle.config.ts  # Loads from root .env.local
```
