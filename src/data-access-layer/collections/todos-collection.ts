/**
 * Todos Collection using TanStack DB Query Collection
 * Handles fetching todos with automatic server sync and query-driven on-demand fetching
 */

import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/main";
import { TodoAPI, type Todo } from "../source/todos";

export const todosCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["todos"],
    queryFn: async () => {
      const todos = await TodoAPI.getAll(50, 0);
      return todos;
    },
    queryClient,
    getKey: (item: Todo) => item.id,
    
    // Persistence handlers for mutations
    onInsert: async ({ transaction }: { transaction: { mutations: Array<{ modified: Todo }> } }) => {
      const newItems = transaction.mutations.map((m) => m.modified);
      await Promise.all(newItems.map((item: Todo) => TodoAPI.create(item)));
      return { refetch: false };
    },

    onUpdate: async ({ transaction }: { transaction: { mutations: Array<{ key: number; modified: Todo }> } }) => {
      await Promise.all(
        transaction.mutations.map((m) =>
          TodoAPI.update(m.key, m.modified)
        )
      );
      return { refetch: false };
    },

    onDelete: async ({ transaction }: { transaction: { mutations: Array<{ key: number }> } }) => {
      const ids = transaction.mutations.map((m) => m.key);
      await Promise.all(ids.map((id: number) => TodoAPI.delete(id)));
      return { refetch: false };
    },
  })
);
