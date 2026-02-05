// Database types for Supabase tables
// These match the SQL schema in supabase/migrations/00001_initial_schema.sql

export type ItemStatus = "active" | "completed" | "archived";

export interface User {
  id: string;
  clerk_id: string;
  email: string;
  name: string | null;
  image_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Item {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  status: ItemStatus;
  created_at: string;
  updated_at: string;
}

// Insert types (for creating new records)
export interface NewUser {
  clerk_id: string;
  email: string;
  name?: string | null;
  image_url?: string | null;
}

export interface NewItem {
  user_id: string;
  title: string;
  description?: string | null;
  status?: ItemStatus;
}

// Update types (for modifying existing records)
export interface UpdateItem {
  title?: string;
  description?: string | null;
  status?: ItemStatus;
}
