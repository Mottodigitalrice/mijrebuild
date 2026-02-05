import { createAdminClient } from "@/lib/supabase/server";
import type { Item, NewItem, UpdateItem } from "@/lib/supabase/types";

export async function getItemsByUserId(userId: string): Promise<Item[]> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("items")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching items:", error);
    throw error;
  }

  return (data as Item[]) || [];
}

export async function createItem(item: NewItem): Promise<Item> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("items")
    .insert({
      user_id: item.user_id,
      title: item.title,
      description: item.description || null,
      status: item.status || "active",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creating item:", error);
    throw error;
  }

  return data as Item;
}

export async function updateItem(id: string, updates: UpdateItem): Promise<Item> {
  const supabase = createAdminClient();

  const { data, error } = await supabase
    .from("items")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating item:", error);
    throw error;
  }

  return data as Item;
}

export async function deleteItem(id: string): Promise<void> {
  const supabase = createAdminClient();

  const { error } = await supabase.from("items").delete().eq("id", id);

  if (error) {
    console.error("Error deleting item:", error);
    throw error;
  }
}
