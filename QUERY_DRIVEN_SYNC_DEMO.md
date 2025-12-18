# Query-Driven Sync Demo - Solving the N+1 Problem

This demo showcases how **TanStack DB's Query-Driven Sync** solves the classic N+1 query problem without requiring manual `getOne()` methods or complex batching logic.

## 🎯 The Problem

You have a normalized API with:
- **Notes** (50 items) - each with an array of `collaboratorIds`
- **Collaborators** (users) - initially fetch 50

**The N+1 Problem:**
> What happens when Note #4 references Collaborator #51 (not yet fetched)?
> 
> Traditional approach: 200+ requests to display 10 items! 😱

## ✨ The Solution: Query-Driven Sync

TanStack DB automatically:
1. ✅ Fetches missing collaborators on-demand
2. ✅ Batches multiple missing IDs into single requests
3. ✅ Caches fetched data to prevent duplicate requests
4. ✅ No manual `getOne()` method needed!

## 📁 Implementation Files

### 1. **Collaborators Collection** (On-Demand Sync)
**File:** `src/data-access-layer/collections/collaborators-collection.ts`

```typescript
export const collaboratorsCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["collaborators"],
    syncMode: "on-demand", // 🔑 This is the magic!
    
    queryFn: async (ctx) => {
      // Parse predicates from TanStack DB
      const { ids, limit } = parseLoadSubsetOptions(
        ctx.meta?.loadSubsetOptions
      );

      // If specific IDs requested (from join), fetch only those
      if (ids && ids.length > 0) {
        // Batch fetch the specific users
        return await fetchUsersById(ids);
      }

      // Default: fetch initial batch
      return await UserAPI.getAll(limit || 50, 0);
    },
  })
);
```

**Key Features:**
- `syncMode: "on-demand"` - Only fetch what queries need
- `loadSubsetOptions` - TanStack DB passes query predicates
- Automatic batching - Multiple missing IDs → Single request

### 2. **Notes Collection** (Eager Sync)
**File:** `src/data-access-layer/collections/notes-collection.ts`

```typescript
export const notesCollection = createCollection(
  queryCollectionOptions({
    queryKey: ["notes"],
    // Default syncMode: "eager" - loads all upfront
    queryFn: async () => {
      return await NoteAPI.getAll(50, 0);
    },
  })
);
```

### 3. **Notes Page Component**
**File:** `src/routes/-components/NotesPage.tsx`

```typescript
export function NotesPage() {
  // Query notes
  const { data: notes } = useLiveQuery((q) =>
    q.from({ notes: notesCollection })
     .select(({ notes }) => notes)
  );

  // Query collaborators (loads initial 50, then on-demand for missing)
  const { data: collaborators } = useLiveQuery((q) =>
    q.from({ collaborators: collaboratorsCollection })
     .select(({ collaborators }) => collaborators)
  );

  // Join client-side (or use TanStack DB's join operators)
  // Missing collaborators are fetched automatically!
}
```

## 🔄 How It Works (Sequence)

1. **Initial Load:**
   ```
   📝 GET /api/notes?limit=50
   👥 GET /api/collaborators?limit=50
   ```

2. **Rendering Notes:**
   - Note #1 → Collaborators [5, 12, 23] ✅ (all in collection)
   - Note #2 → Collaborators [8, 15, 30] ✅ (all in collection)
   - Note #3 → Collaborators [2, 45, 51] ⚠️ (51 not loaded!)

3. **On-Demand Fetch:**
   ```
   🎯 GET /api/collaborators/51
   ```
   TanStack DB detects missing collaborator #51 and fetches it automatically!

4. **Batching:**
   If multiple notes reference missing collaborators:
   ```
   // Instead of:
   GET /api/collaborators/51
   GET /api/collaborators/62
   GET /api/collaborators/73
   
   // TanStack DB does:
   GET /api/collaborators?ids=51,62,73
   ```

## 🎨 UI Features

The demo page shows:
- **Notes list** with collaborator details
- **Real-time stats** (total notes, collaborators loaded, unique IDs)
- **Visual feedback** (badges show loaded vs loading collaborators)
- **Console logs** to see fetch behavior

## 🚀 Running the Demo

1. **Start the dev server:**
   ```bash
   npm run dev
   ```

2. **Navigate to Notes page:**
   - Click "Notes" in the sidebar
   - Or visit: `http://localhost:5173/notes`

3. **Open browser console:**
   Watch for fetch logs:
   ```
   📝 Fetching notes...
   ✅ Fetched 50 notes
   📦 Fetching initial 50 collaborators
   🎯 Fetching specific collaborators: 51, 62
   ```

## 📊 Sync Modes Comparison

| Mode | Use Case | Initial Load | Missing Data |
|------|----------|--------------|--------------|
| **Eager** | Small datasets (<10k rows) | Load all upfront | N/A |
| **On-Demand** | Large datasets, search | Only what's queried | Fetch on access |
| **Progressive** | Collaborative apps | Query subset + background sync | Fast first paint + sub-ms queries |

## 🔗 References

- [TanStack DB Query-Driven Sync Blog Post](https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync)
- [TanStack DB Documentation](https://tanstack.com/db/latest)
- [Query Collection Docs](https://tanstack.com/db/latest/docs/collections/query-collection)

## 💡 Twitter Discussion Context

From [@samwillis](https://twitter.com/samwillis):
> "The query driven sync we have with on-demand collections will already handle this for you, it will trigger the additional call to fetch the collaborator it doesn't have."

**Problem:** 200 requests to fetch 10 items (N+1 problem)

**Solution:** Query-Driven Sync automatically batches and fetches missing data

**No manual work needed!** 🎉

## 🛠️ Extending This Demo

Want to enhance it? Try:

1. **Add TanStack DB joins:**
   ```typescript
   const { data } = useLiveQuery((q) =>
     q.from({ notes: notesCollection })
      .join({ collaborators: collaboratorsCollection },
            (note, collab) => eq(note.collaboratorId, collab.id))
   );
   ```

2. **Add filtering:**
   ```typescript
   .where(({ notes }) => eq(notes.priority, 'high'))
   ```

3. **Add pagination:**
   ```typescript
   .limit(10)
   .offset(page * 10)
   ```

4. **Use progressive sync:**
   ```typescript
   syncMode: "progressive"
   ```

All of these automatically optimize network requests! 🚀

---

Built with ❤️ using [TanStack DB](https://tanstack.com/db)
