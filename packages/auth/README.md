# @repo/auth

Shared authentication package for the Treble LLM monorepo. This package provides Stack Auth integration for all applications.

## Features

- Stack Auth client and server configuration
- Pre-configured AuthProvider component for easy integration
- TypeScript support
- Server-only auth operations

## Installation

This package is already included in the monorepo. To use it in your app:

```json
{
  "dependencies": {
    "@repo/auth": "*"
  }
}
```

## Usage

### Basic Setup with AuthProvider

The easiest way to integrate authentication in your Next.js app:

```tsx
import { AuthProvider } from "@repo/auth/provider";

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

### Advanced Usage

If you need more control, you can import the Stack Auth instances directly:

#### Client-side

```tsx
import { stackClientApp } from "@repo/auth/client";
import { StackProvider, StackTheme } from "@stackframe/stack";

export default function CustomLayout({ children }) {
  return (
    <StackProvider app={stackClientApp}>
      <StackTheme>{children}</StackTheme>
    </StackProvider>
  );
}
```

#### Server-side

```tsx
import { stackServerApp } from "@repo/auth/server";

export async function getServerSideProps() {
  const user = await stackServerApp.getUser();
  return { props: { user } };
}
```

#### Auth Handler Route

Create a catch-all route for Stack Auth pages (sign-in, sign-up, etc.):

```tsx
// app/handler/[...stack]/page.tsx
import { StackHandler } from "@repo/auth/handler";

export default function Handler() {
  return <StackHandler fullPage />;
}
```

## Environment Variables

Make sure to set the following environment variables in your app's `.env.local` file:

```env
NEXT_PUBLIC_STACK_PROJECT_ID=your_project_id
NEXT_PUBLIC_STACK_PUBLISHABLE_CLIENT_KEY=your_publishable_key
STACK_SECRET_SERVER_KEY=your_secret_key
```

**For the web app**: Create/update `apps/web/.env.local` with these values.

**For turborepo**: These variables are declared in `turbo.json` under `globalEnv` to ensure they're available across all tasks.

Get your Stack Auth credentials from [https://app.stack-auth.com/](https://app.stack-auth.com/)

## Exports

- `@repo/auth/client` - Stack Auth client configuration
- `@repo/auth/server` - Stack Auth server configuration (server-only)
- `@repo/auth/provider` - Pre-configured AuthProvider component
- `@repo/auth/handler` - StackHandler component for auth routes

## Stack Auth Documentation

For more information about Stack Auth features and API, visit:
https://docs.stack-auth.com
