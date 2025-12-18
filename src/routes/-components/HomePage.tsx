import { useLiveQuery } from "@tanstack/react-db";
import { eq } from "@tanstack/db";
import { todosCollection } from "@/data-access-layer/collections/todos-collection";
import { usersCollection } from "@/data-access-layer/collections/users-collection";

export function HomePage() {
  const { data, isLoading } = useLiveQuery((q) =>
    q
      .from({ todos: todosCollection })
      .leftJoin({ users: usersCollection }, ({ todos, users }) => eq(todos.userId, users.id))
      .select(({ todos, users }) => ({ ...todos, user: users }))
      .orderBy(({ todos }) => todos.id, "asc")
  );
  if (isLoading) {
    return (
      <div className="flex h-full min-h-screen w-full items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-4xl">⏳</div>
          <p className="mt-4 text-muted-foreground">Loading todos...</p>
        </div>
      </div>
    );
  }
  return (
    <div
      data-test="homepage"
      className="justify-center flex h-full min-h-screen w-full flex-col items-center overflow-auto">
      <h1 className="text-3xl font-bold mb-6">Home Page</h1>
      <div className="w-full max-w-4xl px-4">
        <h2 className="text-2xl font-semibold mb-4">Todos with Users</h2>
        <ul className="space-y-4">
          {data?.map((todo) => (
            <li
              key={todo.id}
              className="border border-border rounded-lg p-6 shadow-sm hover:shadow-md transition-all bg-card">
              <div className="flex items-start justify-between gap-4 mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="text-lg font-bold">
                      {todo.completed ? "✓ Completed" : "○ Pending"}
                    </h3>
                    <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-1 rounded">
                      ID: {todo.id}
                    </span>{" "}
                    <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-1 rounded">
                      Expected user_id: {todo.userId}
                    </span>
                  </div>
                  <p className="text-base text-foreground mb-3">{todo.todo}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-border">
                {todo.user ? (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Assigned to:</span>
                    <span className="font-semibold text-foreground">
                      {todo.user.firstName} {todo.user.lastName}
                    </span>
                    <span className="text-muted-foreground text-xs">({todo.user.email})</span>
                    <span className="text-xs font-mono bg-muted text-muted-foreground px-2 py-0.5 rounded ml-2">
                      User ID: {todo.user.id}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground italic">Unassigned</span>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
