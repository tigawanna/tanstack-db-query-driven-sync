# Quick Start Guide: Query-Driven Sync

## 🚀 See It In Action (30 seconds)

1. **Open the app** (should already be running on `http://localhost:42069`)

2. **Navigate to Notes page:**
   - Click "Notes" in the sidebar
   - Or visit: `http://localhost:42069/notes`

3. **Open Browser Console** (F12)
   - Watch for fetch logs with emoji icons:
   ```
   📝 Fetching notes...
   ✅ Fetched 50 notes
   📦 Fetching initial 50 collaborators
   🎯 Fetching specific collaborators: 51, 62, 73
   ```

4. **Observe the magic:**
   - Only 2-3 network requests total
   - All missing collaborators fetched automatically
   - No N+1 problem! 🎉

## 📖 What You'll See

### Visual Comparison Section
Side-by-side cards showing:
- **Left (Red):** Traditional approach with 200+ requests
- **Right (Green):** Query-Driven Sync with 3 requests

### Statistics Dashboard
- Total notes loaded
- Collaborators in collection
- Unique collaborator IDs referenced

### Notes Grid
- Each note displays:
  - Title and content
  - Note ID badge
  - Collaborator badges (name + ID)
  - Color-coded status (loaded vs loading)

## 🔍 Key Files to Understand

### 1. The Magic File ⭐
**`src/data-access-layer/collections/collaborators-collection.ts`**

This is where query-driven sync happens:
```typescript
syncMode: "on-demand" // The key line!
```

### 2. The Demo Page
**`src/routes/-components/NotesPage.tsx`**

Shows the implementation in action with beautiful UI.

### 3. The Visual Comparison
**`src/components/QueryDrivenSyncDiagram.tsx`**

Educational side-by-side comparison.

## 💡 Understanding the Console Logs

### Initial Load
```
📝 Fetching notes...
✅ Fetched 50 notes
📦 Fetching initial 50 collaborators
```
**What's happening:** Loading notes + initial batch of collaborators

### On-Demand Fetch (if needed)
```
🎯 Fetching specific collaborators: 51, 62, 73
```
**What's happening:** Automatic batch fetch for missing collaborators!

## 🎓 Learning Path

1. **Start here:** Read `QUERY_DRIVEN_SYNC_DEMO.md`
2. **See the code:** Review `collaborators-collection.ts`
3. **Try it:** Visit `/notes` page
4. **Deep dive:** Read the [TanStack DB blog post](https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync)

## 🛠️ Customization Ideas

### Change Sync Mode
Edit `collaborators-collection.ts`:
```typescript
syncMode: "progressive" // Loads subset + background sync
```

### Adjust Initial Load Size
```typescript
const users = await UserAPI.getAll(100, 0); // Load 100 instead of 50
```

### Add Real Joins
```typescript
const { data } = useLiveQuery((q) =>
  q.from({ notes: notesCollection })
   .join({ collaborators: collaboratorsCollection },
         (note, collab) => eq(note.collaboratorId, collab.id))
);
```

## 🎯 Key Takeaways

1. ✅ **No manual batching** - TanStack DB handles it
2. ✅ **No N+1 problems** - Automatic on-demand fetching
3. ✅ **Works with REST APIs** - No GraphQL required
4. ✅ **Production ready** - Use this pattern in real apps

## 📚 Resources

- **Full Docs:** `QUERY_DRIVEN_SYNC_DEMO.md`
- **Implementation:** `IMPLEMENTATION_SUMMARY.md`
- **TanStack DB:** https://tanstack.com/db
- **Blog Post:** https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync

---

**Questions?** Check the Twitter thread or TanStack Discord!

🐦 [@samwillis](https://twitter.com/samwillis) (TanStack DB maintainer)
