# TanStack DB Query-Driven Sync Demo

**Real-world demonstration of solving the N+1 problem with TanStack DB's Query-Driven Sync**

## 🎯 What This Demonstrates

This project showcases **Query-Driven Sync** - an intelligent approach to handling normalized data that eliminates the classic N+1 query problem without manual batching or complex backend changes.

### The Problem We're Solving

When working with normalized APIs, you often face this scenario:
1. Fetch 50 todos (each has a `userId`)
2. Fetch users in bulk (limit based on joined data - e.g., 50, 100, or 200)
3. Join todos with users
4. **Problem:** Some todos reference user IDs beyond the bulk fetch limit
5. **Traditional Solution:** Make 200+ individual requests 😱

**Note:** The bulk limit (200 in our example) is strategic - we pass it from the joining query to batch fetch as much as possible and minimize N+1 scenarios. The limit could be 50, 100, or any number based on your data patterns.

### Our Solution: Intelligent Query-Driven Sync

```typescript
// users-collection.ts
syncMode: "on-demand"

queryFn: async (ctx) => {
  const { filters } = parseLoadSubsetOptions(ctx.meta?.loadSubsetOptions);
  const joinedIds = filters?.[0].value as number[] | undefined;

  // Strategy: Bulk fetch + on-demand fallback
  const users = await UserAPI.getAll(200, 0); // Bulk: 1 request
  
  // Identify missing users from join
  const notFoundJoinedIds = joinedIds
    ? joinedIds.filter((id) => !users.some((user) => user.id === id))
    : [];
  
  // On-demand: Only fetch missing users (e.g., 3 requests instead of 200)
  if (notFoundJoinedIds.length > 0) {
    const fetchedUsers = await Promise.all(
      notFoundJoinedIds.map((id) => UserAPI.getById(id))
    );
    users.push(...fetchedUsers);
  }

  return users;
}
```

## 🚀 Key Features

### 1. **Intelligent Parameter Parsing**
TanStack DB passes query metadata through `ctx.meta.loadSubsetOptions`:
- Detects when collections are being joined
- Identifies which specific IDs are needed
- Parses filters to extract join requirements

### 2. **Hybrid Fetching Strategy**
- **Bulk Fetch First:** Load users in bulk (1 request) - limit can be 50, 100, 200, etc. based on joined data
- **Conditional Supplementation:** Only fetch missing users (e.g., 3 requests for 3 missing)
- **Result:** 4 total requests instead of 203+ requests

The bulk limit is passed from the joining query context - we could use 50, 100, or 200 depending on how many unique user IDs we expect from the todos. A higher limit (200) aggressively reduces N+1 by pre-fetching more data upfront.

### 3. **Automatic Optimization**
```typescript
// Home Page - Left Join
const { data } = useLiveQuery((q) =>
  q.from({ todos: todosCollection })
   .leftJoin({ users: usersCollection }, ({ todos, users }) => 
     eq(todos.userId, users.id)
   )
   .select(({ todos, users }) => ({ ...todos, user: users }))
);
```

When this join executes:
1. ✅ TanStack DB analyzes the join condition
2. ✅ Calls `usersCollection.queryFn` with join context
3. ✅ Our queryFn parses the parameters
4. ✅ Returns bulk data + conditionally fetched missing items
5. ✅ UI renders with complete data

### 4. **Conditional UI Rendering**
Since we use `leftJoin`, some todos might not have users:
```typescript
{todo.user ? (
  <div>
    <span>{todo.user.firstName} {todo.user.lastName}</span>
    <span>User ID: {todo.user.id}</span>
  </div>
) : (
  <div>Unassigned</div>
)}
```

## 📊 Performance Comparison

| Approach | Network Requests | Time | Complexity |
|----------|------------------|------|------------|
| **Naive (N+1)** | 1 (todos) + 200 (users) = 201 | ~10s | Low |
| **Fetch All Users** | 2 (todos + all users) | ~2s | Low |
| **Traditional Batching** | 1 (todos) + 1 (batch users) | ~500ms | High (backend changes) |
| **Query-Driven Sync** | 1 (todos) + 1 (bulk) + 3 (missing) = 5 | ~600ms | Medium (smart client) |

## 🎓 How It Works

### Step 1: Initial Setup
```typescript
// Enable query-driven sync
syncMode: "on-demand"
```

### Step 2: Parse Join Context
```typescript
const { filters } = parseLoadSubsetOptions(ctx.meta?.loadSubsetOptions);
const joinedIds = filters?.[0].value as number[] | undefined;
```

TanStack DB automatically passes:
- `filters`: Array of filter conditions from the join
- `joinedIds`: Specific IDs needed for the join

### Step 3: Intelligent Fetching
```typescript
// Bulk fetch reduces most N+1 scenarios
const users = await UserAPI.getAll(200, 0);

// Only supplement missing data
const notFoundJoinedIds = joinedIds?.filter(
  (id) => !users.some((user) => user.id === id)
);
```

### Step 4: Conditional Supplementation
```typescript
if (notFoundJoinedIds.length > 0) {
  // Only fetch what's missing (3 users instead of 200+)
  const fetchedUsers = await Promise.all(
    notFoundJoinedIds.map((id) => UserAPI.getById(id))
  );
  users.push(...fetchedUsers);
}
```

## 🔍 Real-World Example

**Scenario:** 50 todos referencing user IDs ranging from 1-230

**Without Query-Driven Sync:**
```
GET /todos → 50 items
GET /users/1 → 1 user
GET /users/2 → 1 user
... (230 requests)
Total: 231 requests, ~15 seconds
```

**With Query-Driven Sync:**
```
GET /todos → 50 items
GET /users?limit=200 → 200 users (IDs 1-200)
GET /users/201 → 1 user
GET /users/215 → 1 user
GET /users/230 → 1 user
Total: 5 requests, ~600ms ✨
```

## 🛠️ Project Structure

```
src/
├── routes/
│   ├── index.tsx                    # Home page with todos/users join
│   ├── users.tsx                    # Users list page
│   └── -components/
│       ├── HomePage.tsx             # Demonstrates left join with conditional rendering
│       └── UsersPage.tsx            # Simple users list
├── data-access-layer/
│   └── collections/
│       ├── todos-collection.ts      # Standard eager sync
│       └── users-collection.ts      # ⭐ Query-driven sync with parameter parsing
```

## 🎯 Key Takeaways

1. **Parse Query Context:** Use `parseLoadSubsetOptions` to understand what TanStack DB needs
2. **Bulk + Supplement:** Fetch most data in bulk, supplement missing items on-demand
3. **Trade-offs Matter:** Limited N+1 for edge cases vs. over-fetching everything
4. **Conditional Rendering:** Handle optional joins gracefully with proper UI states
5. **No Backend Changes:** Works with existing REST APIs

## 🚀 Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Visit the pages
- Home (/) - See todos with users (left join demonstration)
- Users (/users) - See all users from the collection
```

## 📚 Learn More

- **[TanStack DB Query-Driven Sync Blog Post](https://tanstack.com/blog/tanstack-db-0.5-query-driven-sync)**
- **[TanStack DB Documentation](https://tanstack.com/db/latest)**
- **[Live Queries Guide](https://tanstack.com/db/latest/docs/guides/live-queries)**



Built with ❤️ using [TanStack DB](https://tanstack.com/db)
