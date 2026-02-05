# Setting Up a New Demo Project

## Quick Start

1. **Clone this template:**
   ```bash
   git clone [this-repo-url] my-new-demo
   cd my-new-demo
   rm -rf .git
   git init
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Supabase:**
   - Go to https://supabase.com/dashboard
   - Create a new project
   - Go to **SQL Editor** and run the migration:
     ```sql
     -- Copy contents from supabase/migrations/00001_initial_schema.sql
     ```
   - Go to **Settings → API** and copy your keys to `.env.local`

4. **Set up Clerk:**
   - Go to https://dashboard.clerk.com
   - Create new application
   - Copy keys to `.env.local`

5. **Set up Clerk Webhook:**
   - In Clerk dashboard, go to **Webhooks**
   - Create a new endpoint: `https://your-domain.com/api/webhooks/clerk`
   - For local development, use ngrok: `https://your-ngrok-domain.ngrok-free.app/api/webhooks/clerk`
   - Select events: `user.created`, `user.updated`, `user.deleted`
   - Copy the **Signing Secret** to `CLERK_WEBHOOK_SECRET` in `.env.local`

6. **Set up OpenRouter:**
   - Go to https://openrouter.ai/keys
   - Copy API key to `.env.local`

7. **Start development:**
   ```bash
   npm run dev
   ```

## Customization Checklist

- [ ] Update `package.json` name
- [ ] Update page titles in `src/app/layout.tsx`
- [ ] Customize landing page (`src/app/page.tsx`)
- [ ] Modify color scheme in `src/app/globals.css`
- [ ] Update sidebar navigation (`src/components/layout/sidebar.tsx`)
- [ ] Add database tables in `supabase/migrations/`
- [ ] Create data access functions in `src/lib/db/`

## Environment Variables

Copy `.env.example` to `.env.local` and fill in:

```env
# Supabase (from supabase.com/dashboard → Settings → API)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Clerk (from dashboard.clerk.com)
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
CLERK_WEBHOOK_SECRET=

# OpenRouter (from openrouter.ai/keys)
OPENROUTER_API_KEY=

# ngrok (for local webhook testing)
NGROK_DOMAIN=
```

## Project Structure

```
src/
├── app/                    # Next.js pages
│   ├── (auth)/             # Sign in/up pages
│   ├── (dashboard)/        # Protected pages
│   └── api/
│       └── webhooks/
│           └── clerk/      # Clerk webhook handler
├── components/
│   ├── ui/                 # shadcn components
│   ├── layout/             # Header, Sidebar
│   ├── shared/             # Reusable components
│   └── features/           # Feature components
├── lib/
│   ├── db/                 # Data access layer
│   └── supabase/           # Supabase client & types
└── types/                  # TypeScript types

supabase/
└── migrations/             # SQL migration files
```

## Adding Features

### 1. Add a new database table

Create a new migration file `supabase/migrations/00002_new_table.sql`:
```sql
CREATE TABLE new_table (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  field1 TEXT NOT NULL,
  field2 INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_new_table_user_id ON new_table(user_id);

ALTER TABLE new_table ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role has full access to new_table" ON new_table
  FOR ALL USING (true);
```

Run the migration in Supabase SQL Editor.

### 2. Create data access layer

Create `src/lib/db/newTable.ts`:
```typescript
import { createAdminClient } from "@/lib/supabase/server";

export async function getNewTableByUserId(userId: string) {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("new_table")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function createNewTableItem(item: { user_id: string; field1: string; field2?: number }) {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("new_table")
    .insert(item)
    .select()
    .single();

  if (error) throw error;
  return data;
}
```

### 3. Create server actions

Create `src/app/(dashboard)/new-feature/actions.ts`:
```typescript
"use server";

import { auth } from "@clerk/nextjs/server";
import { getUserByClerkId } from "@/lib/db/users";
import { createNewTableItem, getNewTableByUserId } from "@/lib/db/newTable";
import { revalidatePath } from "next/cache";

export async function getItems() {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  const user = await getUserByClerkId(clerkId);
  if (!user) throw new Error("User not found");

  return getNewTableByUserId(user.id);
}

export async function createItem(formData: FormData) {
  const { userId: clerkId } = await auth();
  if (!clerkId) throw new Error("Unauthorized");

  const user = await getUserByClerkId(clerkId);
  if (!user) throw new Error("User not found");

  const field1 = formData.get("field1") as string;

  await createNewTableItem({
    user_id: user.id,
    field1,
  });

  revalidatePath("/new-feature");
}
```

### 4. Create UI components

Create `src/components/features/new-feature/`:
- `list.tsx` - Display items
- `form.tsx` - Create/edit form
- `item.tsx` - Single item display

### 5. Add page

Create `src/app/(dashboard)/new-feature/page.tsx`

### 6. Update navigation

Edit `src/components/layout/sidebar.tsx` to add the new route.

## Deployment

### Vercel (Frontend)

1. Push to GitHub
2. Connect repo to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy

### Supabase (Database)

Your Supabase project is already hosted. For new migrations:

1. Go to Supabase SQL Editor
2. Run your migration SQL
3. Test the changes

> **Tip:** For production, consider using Supabase CLI for migration management:
> ```bash
> npx supabase db push
> ```

### Clerk Webhook (Production)

Update your Clerk webhook endpoint to your production URL:
- `https://your-app.vercel.app/api/webhooks/clerk`

## Troubleshooting

### "User not found in database"
The Clerk webhook may not have synced the user yet. Check:
1. Webhook endpoint is correct in Clerk dashboard
2. `CLERK_WEBHOOK_SECRET` matches the signing secret
3. Check Clerk webhook logs for errors

### "Supabase connection error"
Verify your environment variables:
- `NEXT_PUBLIC_SUPABASE_URL` should be `https://your-project.supabase.co`
- `SUPABASE_SERVICE_ROLE_KEY` is the service role key (not anon key)

### "Clerk middleware error"
Check that `CLERK_SECRET_KEY` is set correctly.

### "OpenRouter API error"
Verify `OPENROUTER_API_KEY` is valid and has credits.

### "Webhook not receiving events (local development)"
1. Start ngrok: `ngrok http 3000 --domain=your-domain.ngrok-free.app`
2. Update Clerk webhook URL to use ngrok domain
3. Check ngrok dashboard for incoming requests
