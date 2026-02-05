---
name: supabase
description: Use this skill when working with Supabase database—PostgreSQL queries, server actions, data access layer, types, and Clerk webhook integration.
---

# Supabase Database Skill

## Overview
This project uses Supabase (PostgreSQL) with a data access layer pattern. User sync happens via Clerk webhooks.

## Project Structure

```
src/lib/
├── supabase/
│   ├── client.ts       # Browser client (rarely needed)
│   ├── server.ts       # Server + admin clients
│   └── types.ts        # Database types
└── db/
    ├── users.ts        # User CRUD operations
    └── items.ts        # Items CRUD operations

supabase/
├── migrations/         # SQL migration files
└── README.md           # Setup instructions
```

## Client Types

### Admin Client (Most Common)
Bypasses Row Level Security. Use in server actions and API routes.

```typescript
import { createAdminClient } from "@/lib/supabase/server";

const supabase = createAdminClient();
const { data, error } = await supabase
  .from("items")
  .select("*")
  .eq("user_id", userId);
```

### Server Client
For server components with RLS. Requires cookie handling.

```typescript
import { createClient } from "@/lib/supabase/server";

const supabase = await createClient();
```

### Browser Client
For client-side queries (use sparingly).

```typescript
import { createClient } from "@/lib/supabase/client";

const supabase = createClient();
```

## Data Access Layer Pattern

Keep database logic in `src/lib/db/`:

```typescript
// src/lib/db/items.ts
import { createAdminClient } from "@/lib/supabase/server";
import type { Item } from "@/lib/supabase/types";

export async function getItemsByUserId(userId: string): Promise<Item[]> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}
```

## Server Actions Pattern

Wrap data access in server actions:

```typescript
// src/app/(dashboard)/items/actions.ts
"use server";

import { getUserByClerkId } from "@/lib/db/users";
import { getItemsByUserId } from "@/lib/db/items";

export async function getItems(clerkId: string) {
  const user = await getUserByClerkId(clerkId);
  if (!user) return [];
  return getItemsByUserId(user.id);
}
```

## Client Component Usage

```typescript
"use client";

import { useState, useEffect, useTransition } from "react";
import { useUser } from "@clerk/nextjs";
import { getItems, addItem } from "./actions";

export default function ItemsPage() {
  const { user } = useUser();
  const [items, setItems] = useState([]);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (user?.id) {
      getItems(user.id).then(setItems);
    }
  }, [user?.id]);

  const handleAdd = (title: string) => {
    startTransition(async () => {
      const newItem = await addItem(user!.id, title);
      setItems((prev) => [newItem, ...prev]);
    });
  };

  return /* ... */;
}
```

## Types

Define types in `src/lib/supabase/types.ts`:

```typescript
export interface Database {
  public: {
    Tables: {
      items: {
        Row: { id: string; title: string; /* ... */ };
        Insert: { title: string; /* ... */ };
        Update: { title?: string; /* ... */ };
      };
    };
  };
}

export type Item = Database["public"]["Tables"]["items"]["Row"];
```

## SQL Migrations

Add migrations to `supabase/migrations/`:

```sql
-- supabase/migrations/00002_add_feature.sql
ALTER TABLE items ADD COLUMN priority INTEGER DEFAULT 0;
CREATE INDEX idx_items_priority ON items(priority);
```

Run in Supabase SQL Editor or via CLI.

## User Sync (Clerk Webhook)

Users sync automatically via `/api/webhooks/clerk`:
1. User signs up in Clerk
2. Clerk sends webhook
3. Handler upserts to `users` table

No client-side sync needed.

## Common Patterns

### Error Handling
```typescript
const { data, error } = await supabase.from("items").select();
if (error && error.code !== "PGRST116") { // PGRST116 = not found
  throw error;
}
```

### Upsert with Conflict
```typescript
const { data } = await supabase
  .from("users")
  .upsert({ clerk_id, email, name }, { onConflict: "clerk_id" })
  .select()
  .single();
```

### Foreign Key Joins
```typescript
const { data } = await supabase
  .from("items")
  .select("*, users(name, email)")
  .eq("user_id", userId);
```
