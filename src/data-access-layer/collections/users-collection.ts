/**
 * Users Collection using TanStack DB Query Collection
 * Handles fetching users with automatic server sync
 * Configured for on-demand fetching to support query-driven joins with todos
 */

import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/main";
import { UserAPI, type User } from "../source/users";

export const usersCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["users"],
    syncMode: "on-demand", // Enable on-demand fetching for joins
    queryFn: async (ctx: { meta?: { loadSubsetOptions?: { where?: unknown } } }) => {
      // Check if we have specific user IDs to fetch (from joins)
      const { loadSubsetOptions } = ctx.meta || {};
      console.log("🔄 Fetching users with context:", loadSubsetOptions);
      if (loadSubsetOptions?.where) {
        // Parse the where clause to get specific user IDs
        // This is called when todos collection joins with users
        // For now, fetch all users (can be optimized later)
        const users = await UserAPI.getAll(50, 0);
        return users;
      }
      
      // Default: fetch all users
      const users = await UserAPI.getAll(10, 0);
      return users;
    },
    queryClient,
    getKey: (item: User) => item.id,

    // Persistence handlers for mutations
    onInsert: async ({ transaction }: { transaction: { mutations: Array<{ modified: User }> } }) => {
      const newItems = transaction.mutations.map((m) => m.modified);
      await Promise.all(newItems.map((item: User) => UserAPI.create(item)));
      return { refetch: false };
    },

    onUpdate: async ({ transaction }: { transaction: { mutations: Array<{ key: number; modified: User }> } }) => {
      await Promise.all(
        transaction.mutations.map((m) =>
          UserAPI.update(m.key, m.modified)
        )
      );
      return { refetch: false };
    },

    onDelete: async ({ transaction }: { transaction: { mutations: Array<{ key: number }> } }) => {
      const ids = transaction.mutations.map((m) => m.key);
      await Promise.all(ids.map((id: number) => UserAPI.delete(id)));
      return { refetch: false };
    },
  })
);
