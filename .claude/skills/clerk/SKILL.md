---
name: clerk
description: Use this skill when working with Clerk authentication—sign-in/sign-up flows, middleware protection, server-side auth, client-side hooks, and user sync with Supabase via webhook.
---

# Clerk Authentication Skill

## Overview
This project uses Clerk for authentication. Users are synced to Supabase via webhook (no client-side sync needed).

## Key Components

### ClerkProvider
Already set up in `src/app/layout.tsx`. Wraps entire app.

### Sign In/Up Pages
Pre-built at `/sign-in` and `/sign-up`.

### Middleware (`src/middleware.ts`)
Protects routes. Public routes defined in `isPublicRoute` matcher.

### Server-Side Auth
```typescript
import { auth, currentUser } from "@clerk/nextjs/server";

// In Server Components or API routes
export default async function Page() {
  const { userId } = await auth();
  const user = await currentUser();

  if (!userId) {
    redirect("/sign-in");
  }
}
```

### Client-Side Auth
```typescript
"use client";
import { useUser, useAuth } from "@clerk/nextjs";

function Profile() {
  const { user, isLoaded, isSignedIn } = useUser();
  const { signOut } = useAuth();

  if (!isLoaded) return <div>Loading...</div>;
  if (!isSignedIn) return <div>Not signed in</div>;

  return <div>Hello {user.firstName}</div>;
}
```

### UserButton Component
```typescript
import { UserButton } from "@clerk/nextjs";

// Dropdown with user avatar, profile, sign out
<UserButton afterSignOutUrl="/" />
```

## User Sync (Webhook)

Users sync automatically to Supabase via webhook at `/api/webhooks/clerk`:

1. User signs up/updates in Clerk
2. Clerk sends POST to `/api/webhooks/clerk`
3. Webhook handler verifies signature (svix)
4. Handler upserts user to `users` table

No client-side sync code needed.

### Webhook Setup
1. Go to [Clerk Dashboard](https://dashboard.clerk.com) → Webhooks
2. Create endpoint: `https://your-domain.com/api/webhooks/clerk`
3. Select events: `user.created`, `user.updated`, `user.deleted`
4. Copy signing secret → `CLERK_WEBHOOK_SECRET`

For local dev with ngrok:
```bash
npm run dev:share
# Use ngrok URL for webhook endpoint
```

## Environment Variables
```env
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_...
CLERK_SECRET_KEY=sk_...
CLERK_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

## Get Keys
1. Go to https://dashboard.clerk.com
2. Create or select project
3. Copy keys from "API Keys" section
4. Set up webhook and copy signing secret
