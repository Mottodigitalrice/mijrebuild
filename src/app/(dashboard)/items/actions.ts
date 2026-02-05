"use server";

import { getUserByClerkId } from "@/lib/db/users";
import {
  getItemsByUserId,
  createItem,
  updateItem,
  deleteItem,
} from "@/lib/db/items";
import type { Item, ItemStatus } from "@/lib/supabase/types";

export async function getItems(clerkId: string): Promise<Item[]> {
  const user = await getUserByClerkId(clerkId);
  if (!user) {
    return [];
  }
  return getItemsByUserId(user.id);
}

export async function addItem(clerkId: string, title: string): Promise<Item> {
  const user = await getUserByClerkId(clerkId);
  if (!user) {
    throw new Error("User not found");
  }

  return createItem({
    user_id: user.id,
    title,
    status: "active",
  });
}

export async function updateItemStatus(
  id: string,
  status: ItemStatus
): Promise<Item> {
  return updateItem(id, { status });
}

export async function removeItem(id: string): Promise<void> {
  return deleteItem(id);
}
