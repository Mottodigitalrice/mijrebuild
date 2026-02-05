# Supabase Setup

## 1. Create Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the project to be provisioned

## 2. Run Migration

1. Go to **SQL Editor** in your Supabase dashboard
2. Copy the contents of `migrations/00001_initial_schema.sql`
3. Paste and run the SQL

## 3. Get API Keys

Go to **Settings > API** and copy:

- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon/public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- **service_role key** → `SUPABASE_SERVICE_ROLE_KEY`

## 4. Set Environment Variables

Add to your `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

## 5. Set Up Clerk Webhook

1. Go to [Clerk Dashboard](https://dashboard.clerk.com) → Webhooks
2. Create a new webhook endpoint:
   - **URL**: `https://your-domain.com/api/webhooks/clerk`
   - **Events**: Select `user.created`, `user.updated`, `user.deleted`
3. Copy the **Signing Secret** → `CLERK_WEBHOOK_SECRET`

For local development with ngrok:
```bash
npm run dev:share
# Use the ngrok URL for the webhook endpoint
```

## Schema Overview

### users
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| clerk_id | TEXT | Clerk user ID (unique) |
| email | TEXT | User email |
| name | TEXT | Display name |
| image_url | TEXT | Profile image URL |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### items
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Foreign key to users |
| title | TEXT | Item title |
| description | TEXT | Optional description |
| status | ENUM | active, completed, archived |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |
