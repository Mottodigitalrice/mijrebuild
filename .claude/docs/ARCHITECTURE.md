# Architecture

## System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Vercel                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │                    Next.js App                       │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────┐  │    │
│  │  │  App Router  │  │  API Routes  │  │ Middleware│  │    │
│  │  │  (pages)     │  │  (/api/*)    │  │  (auth)   │  │    │
│  │  └──────────────┘  └──────────────┘  └───────────┘  │    │
│  └─────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         │                    │                    │
    ┌────▼────┐          ┌────▼────┐         ┌────▼────┐
    │  Clerk  │──webhook─▶│Supabase │         │OpenRouter│
    │  (Auth) │          │  (DB)   │         │  (AI)   │
    └─────────┘          └─────────┘         └─────────┘
```

## Request Flow

### Authenticated Page Request
1. Browser requests `/dashboard`
2. Middleware checks Clerk session
3. If no session → redirect to `/sign-in`
4. If valid → render server component
5. Server component can call Supabase directly

### User Sync Flow (Clerk → Supabase)
1. User signs up/updates in Clerk
2. Clerk sends webhook to `/api/webhooks/clerk`
3. Webhook handler verifies signature with svix
4. Handler upserts user to Supabase `users` table

### Data Mutation Flow
1. User action triggers server action
2. Server action calls data access layer (`src/lib/db/*`)
3. Data access layer queries Supabase with admin client
4. Response returned to client
5. Client updates local state

### AI Request Flow
1. Client sends POST to `/api/ai`
2. API route validates user session
3. Calls OpenRouter with selected model
4. Returns response (streaming or complete)

## Project Structure

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Public auth pages
│   │   ├── sign-in/        # Clerk sign-in
│   │   └── sign-up/        # Clerk sign-up
│   ├── (dashboard)/        # Protected pages
│   │   ├── layout.tsx      # Dashboard shell
│   │   ├── page.tsx        # Main dashboard
│   │   └── items/
│   │       ├── page.tsx    # Items UI
│   │       └── actions.ts  # Server actions
│   ├── api/                # API routes
│   │   ├── ai/route.ts     # AI endpoint
│   │   └── webhooks/
│   │       └── clerk/route.ts  # Clerk webhook
│   ├── layout.tsx          # Root layout (providers)
│   └── page.tsx            # Landing page
├── components/
│   ├── ui/                 # shadcn/ui components
│   ├── layout/             # Header, Sidebar, Footer
│   ├── shared/             # Reusable components
│   └── features/           # Feature-specific components
├── lib/                    # Utilities
│   ├── utils.ts            # General utilities
│   ├── openrouter.ts       # AI client
│   ├── supabase/           # Supabase clients
│   │   ├── client.ts       # Browser client
│   │   ├── server.ts       # Server + admin clients
│   │   └── types.ts        # Database types
│   └── db/                 # Data access layer
│       ├── users.ts        # User operations
│       └── items.ts        # Items operations
├── hooks/                  # Custom React hooks
└── types/                  # TypeScript types

supabase/
├── migrations/             # SQL migrations
│   └── 00001_initial_schema.sql
└── README.md               # Setup instructions
```

## Key Patterns

### Server vs Client Components

**Server Components (default):**
- Fetch data directly
- Access server-only resources
- No interactivity

**Client Components ("use client"):**
- User interactions
- Browser APIs
- State management

### Data Fetching

```typescript
// Server Action pattern
"use server";

import { getUserByClerkId } from "@/lib/db/users";
import { getItemsByUserId } from "@/lib/db/items";

export async function getItems(clerkId: string) {
  const user = await getUserByClerkId(clerkId);
  if (!user) return [];
  return getItemsByUserId(user.id);
}

// Client usage with useEffect + useState
const [items, setItems] = useState<Item[]>([]);

useEffect(() => {
  getItems(user.id).then(setItems);
}, [user.id]);
```

### Authentication Patterns

```typescript
// Server-side
import { auth } from "@clerk/nextjs/server";
const { userId } = await auth();

// Client-side
import { useUser } from "@clerk/nextjs";
const { user, isLoaded } = useUser();
```

### Supabase Client Usage

```typescript
// Browser client (for client components if needed)
import { createClient } from "@/lib/supabase/client";
const supabase = createClient();

// Server client (for server components)
import { createClient } from "@/lib/supabase/server";
const supabase = await createClient();

// Admin client (bypasses RLS, for server actions)
import { createAdminClient } from "@/lib/supabase/server";
const supabase = createAdminClient();
```

## Environment Boundaries

| Variable | Where Used | Prefix |
|----------|------------|--------|
| Clerk Publishable Key | Client | `NEXT_PUBLIC_` |
| Clerk Secret Key | Server only | none |
| Supabase URL | Both | `NEXT_PUBLIC_` |
| Supabase Anon Key | Both | `NEXT_PUBLIC_` |
| Supabase Service Role | Server only | none |
| OpenRouter Key | Server only | none |
