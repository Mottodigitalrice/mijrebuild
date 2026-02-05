import { createAdminClient } from "@/lib/supabase/server";
import type { User } from "@/lib/supabase/types";

export async function getUserByClerkId(clerkId: string): Promise<User | null> {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("clerk_id", clerkId)
    .single();

  if (error && error.code !== "PGRST116") {
    console.error("Error fetching user:", error);
    throw error;
  }

  return data as User | null;
}

export async function upsertUser(userData: {
  clerkId: string;
  email: string;
  name?: string | null;
  imageUrl?: string | null;
}): Promise<User> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("users")
    .upsert(
      {
        clerk_id: userData.clerkId,
        email: userData.email,
        name: userData.name,
        image_url: userData.imageUrl,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "clerk_id",
      }
    )
    .select()
    .single();

  if (error) {
    console.error("Error upserting user:", error);
    throw error;
  }

  return data as User;
}

export async function deleteUser(clerkId: string): Promise<void> {
  const supabase = createAdminClient();

  const { error } = await supabase
    .from("users")
    .delete()
    .eq("clerk_id", clerkId);

  if (error) {
    console.error("Error deleting user:", error);
    throw error;
  }
}
