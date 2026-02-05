"use client";

import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Plus, Check, Archive, Trash2 } from "lucide-react";
import { useState, useEffect, useTransition } from "react";
import {
  getItems,
  addItem,
  updateItemStatus,
  removeItem,
} from "./actions";
import type { Item } from "@/lib/supabase/types";

export default function ItemsPage() {
  const { user, isLoaded } = useUser();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState("");
  const [isPending, startTransition] = useTransition();

  // Fetch items on mount and when user changes
  useEffect(() => {
    if (!user?.id) return;

    async function fetchItems() {
      try {
        const data = await getItems(user!.id);
        setItems(data);
      } catch (error) {
        console.error("Failed to fetch items:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchItems();
  }, [user?.id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !user?.id) return;

    startTransition(async () => {
      try {
        const newItem = await addItem(user.id, newTitle.trim());
        setItems((prev) => [newItem, ...prev]);
        setNewTitle("");
      } catch (error) {
        console.error("Failed to create item:", error);
      }
    });
  };

  const handleStatusChange = async (
    id: string,
    status: "active" | "completed" | "archived"
  ) => {
    startTransition(async () => {
      try {
        const updated = await updateItemStatus(id, status);
        setItems((prev) =>
          prev.map((item) => (item.id === id ? updated : item))
        );
      } catch (error) {
        console.error("Failed to update item:", error);
      }
    });
  };

  const handleDelete = async (id: string) => {
    startTransition(async () => {
      try {
        await removeItem(id);
        setItems((prev) => prev.filter((item) => item.id !== id));
      } catch (error) {
        console.error("Failed to delete item:", error);
      }
    });
  };

  // Loading state
  if (!isLoaded || loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  // Not signed in
  if (!user) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Items</h1>
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            Please sign in to view your items.
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeItems = items.filter((i) => i.status === "active");
  const completedItems = items.filter((i) => i.status === "completed");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Items</h1>
        <p className="text-muted-foreground">Manage your items</p>
      </div>

      {/* Add new item */}
      <form onSubmit={handleCreate} className="flex gap-2">
        <Input
          placeholder="Add a new item..."
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          className="flex-1"
          disabled={isPending}
        />
        <Button type="submit" disabled={!newTitle.trim() || isPending}>
          <Plus className="mr-2 h-4 w-4" />
          Add
        </Button>
      </form>

      {/* Active items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Active
            <Badge variant="secondary">{activeItems.length}</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeItems.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No active items. Add one above!
            </p>
          ) : (
            <ul className="space-y-2">
              {activeItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border p-3"
                >
                  <span>{item.title}</span>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleStatusChange(item.id, "completed")}
                      disabled={isPending}
                      title="Mark complete"
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleStatusChange(item.id, "archived")}
                      disabled={isPending}
                      title="Archive"
                    >
                      <Archive className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(item.id)}
                      disabled={isPending}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Completed items */}
      {completedItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-muted-foreground">
              Completed
              <Badge variant="outline">{completedItems.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {completedItems.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border p-3 opacity-60"
                >
                  <span className="line-through">{item.title}</span>
                  <div className="flex gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleStatusChange(item.id, "active")}
                      disabled={isPending}
                      title="Restore"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => handleDelete(item.id)}
                      disabled={isPending}
                      title="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
