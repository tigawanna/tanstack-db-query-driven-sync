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
      const { filters, sorts, limit } = parseLoadSubsetOptions(ctx.meta?.loadSubsetOptions);
      const joinedIds = filters?.[0].value as number[] | undefined;

      // Default: fetch all users
      const users = await UserAPI.getAll(200, 0);
      const notFoundJoinedIds = joinedIds
        ? joinedIds.filter(
            (id) => !users.some((user) => user.id === id)
          )
        : [];
      // If joining, fetch missing users by IDs 
      // Ideally the item we're joining into already exists in the collection we fetched from the bulk endpoint but just in case, we fetch missing ones here , it will result in N+1 requests but could be mitigated by inreasing the initial bulk limit and hoping most are present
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
