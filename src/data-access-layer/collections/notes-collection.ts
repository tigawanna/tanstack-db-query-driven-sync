/**
 * Notes Collection with eager sync
 * 
 * This collection fetches notes with collaborator IDs.
 * When joined with collaboratorsCollection, missing collaborators
 * are automatically fetched via query-driven sync.
 */

import { createCollection } from "@tanstack/db";
import { queryCollectionOptions } from "@tanstack/query-db-collection";
import { queryClient } from "@/main";
import { NoteAPI, type Note } from "../source/notes";

export const notesCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["notes"],
    queryFn: async () => {
      console.log("📝 Fetching notes...");
      const notes = await NoteAPI.getAll(50, 0);
      console.log(`✅ Fetched ${notes.length} notes`);
      return notes;
    },
    queryClient,
    getKey: (item: Note) => item.id,

    // Persistence handlers for mutations
    onInsert: async ({ transaction }: { transaction: { mutations: Array<{ modified: Note }> } }) => {
      const newItems = transaction.mutations.map((m) => m.modified);
      await Promise.all(newItems.map((item: Note) => NoteAPI.create(item)));
      return { refetch: false };
    },

    onUpdate: async ({ transaction }: { transaction: { mutations: Array<{ key: number; modified: Note }> } }) => {
      await Promise.all(
        transaction.mutations.map((m) => NoteAPI.update(m.key, m.modified))
      );
      return { refetch: false };
    },

    onDelete: async ({ transaction }: { transaction: { mutations: Array<{ key: number }> } }) => {
      const ids = transaction.mutations.map((m) => m.key);
      await Promise.all(ids.map((id: number) => NoteAPI.delete(id)));
      return { refetch: false };
    },
  })
);
