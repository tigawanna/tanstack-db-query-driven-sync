/**
 * Users Collection using TanStack DB Query Collection
 * Handles fetching users with automatic server sync
 * Configured for on-demand fetching to support query-driven joins with todos
 */

import { createCollection, parseLoadSubsetOptions } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/main";
import { UserAPI, type User } from "../source/users";

export const usersCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["users"],
    syncMode: "on-demand", // Enable on-demand fetching for joins
    queryFn: async (ctx) => {
      const { filters, sorts, limit } = parseLoadSubsetOptions(ctx?.meta?.loadSubsetOptions);
      const joinedIds = filters?.[0]?.value as number[] | undefined;

      // Strategy: Bulk fetch + on-demand fallback to minimize N+1 queries
      // Example: If we fetch 200 users upfront but 3 todos still reference user IDs > 200,
      // we only fetch those specific missing users (e.g., 3 extra requests instead of 203 that we'd need before tanstack/db)
      const users = await UserAPI.getAll(limit || 200, 0);
      // Identify which joined IDs are missing from our bulk fetch
      const notFoundJoinedIds = joinedIds
        ? joinedIds.filter((id) => !users.some((user) => user.id === id))
        : [];
      console.log(" notFoundJoinedIds:", notFoundJoinedIds);
      // On-demand fetch: Only retrieve users that weren't in the initial bulk load
      // This solves the N+1 problem by batching missing items
      // Trade-off: Allows limited N+1 for edge cases vs. fetching everything upfront
      // Mitigation: Increase initial bulk limit (200 -> 500) to reduce likelihood in cases where that could apply
      if (notFoundJoinedIds.length > 0) {
        console.log("➕ Fetching missing joined users:", notFoundJoinedIds);
        const fetchedUsers = await Promise.all(
          notFoundJoinedIds.map((id) => UserAPI.getById(id))
        );
        users.push(...fetchedUsers);
      }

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
