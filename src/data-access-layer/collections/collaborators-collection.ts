/**
 * Collaborators Collection (using on-demand sync mode)
 * 
 * This collection demonstrates query-driven sync to solve the N+1 problem.
 * When notes join with collaborators, missing collaborators are fetched on-demand.
 * 
 * Key features:
 * - syncMode: "on-demand" - Only fetch what queries request
 * - Automatic join optimization - Batches requests for missing collaborators
 * - No N+1 problem - Fetches only unfetched collaborators
 * 
 * Use case from Twitter discussion:
 * 1. Fetch 50 notes with collaborator IDs
 * 2. Fetch initial 50 collaborators 
 * 3. If note #4 references collaborator #51 (not yet fetched)
 * 4. Query-driven sync automatically fetches collaborator #51
 * 5. No manual getOne() method needed - it's built-in!
 */

import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/main";
import { UserAPI, type User } from "../source/users";

/**
 * Helper to parse loadSubsetOptions into API parameters
 * This maps TanStack DB predicates to your REST API format
 */
function parseLoadSubsetOptions(loadSubsetOptions?: {
  where?: unknown;
  orderBy?: unknown;
  limit?: number;
}): { ids?: number[]; limit?: number } {
  if (!loadSubsetOptions) return {};

  const params: { ids?: number[]; limit?: number } = {};

  // Extract IDs from where clause (for join optimization)
  // TanStack DB will pass specific IDs when joining
  if (loadSubsetOptions.where) {
    // Parse where clause to extract user IDs
    // This is simplified - in production, use parseWhereExpression
    const where = loadSubsetOptions.where as Record<string, unknown>;
    if (where && typeof where === "object") {
      // Check for "in" operator (batch fetch for joins)
      if (where.operator === "in" && Array.isArray(where.value)) {
        params.ids = where.value as number[];
      }
      // Check for "eq" operator (single ID fetch)
      if (where.operator === "eq" && typeof where.value === "number") {
        params.ids = [where.value];
      }
    }
  }

  if (loadSubsetOptions.limit) {
    params.limit = loadSubsetOptions.limit;
  }

  return params;
}

/**
 * Collaborators Collection with on-demand sync
 * 
 * This is the key to solving the N+1 problem!
 * - Initial load: fetch first 50 collaborators
 * - On join: automatically fetch missing collaborators
 * - Batched: groups multiple missing IDs into single request
 */
export const collaboratorsCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["collaborators"],
    syncMode: "on-demand", // ✨ This enables query-driven sync!
    
    queryFn: async (ctx: { meta?: { loadSubsetOptions?: { where?: unknown; limit?: number } } }) => {
      console.log("🔄 Fetching collaborators with context:", ctx.meta?.loadSubsetOptions);
      
      const { ids, limit } = parseLoadSubsetOptions(ctx.meta?.loadSubsetOptions);

      // If specific IDs requested (from join), fetch only those
      if (ids && ids.length > 0) {
        console.log(`🎯 Fetching specific collaborators: ${ids.join(", ")}`);
        
        // Batch fetch the specific users
        // In production, your API should support ?ids=1,2,3 for batch fetching
        const users = await Promise.all(
          ids.map(async (id) => {
            try {
              return await UserAPI.getById(id);
            } catch (error) {
              console.warn(`⚠️ Failed to fetch collaborator ${id}:`, error);
              return null;
            }
          })
        );
        
        return users.filter((u): u is User => u !== null);
      }

      // Default: fetch initial batch of collaborators
      console.log(`📦 Fetching initial ${limit || 50} collaborators`);
      const users = await UserAPI.getAll(limit || 50, 0);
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
        transaction.mutations.map((m) => UserAPI.update(m.key, m.modified))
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
