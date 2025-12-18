/**
 * Data Access Layer - TanStack DB Query Collections
 * 
 * Exports TanStack DB collections with automatic query-driven sync.
 */

// TanStack DB Collections
export { todosCollection } from "./collections/todos-collection";
export { usersCollection } from "./collections/users-collection";
export { notesCollection } from "./collections/notes-collection";
export { collaboratorsCollection } from "./collections/collaborators-collection";

// Models & API
export { User, UserAPI } from "./source/users";
export { Todo, TodoAPI } from "./source/todos";
export { Note, NoteAPI } from "./source/notes";

// HTTP client abstraction
export { HttpClient, type RequestConfig, type ResponseData } from "../utils/http-client";

// Types
export type * from "./types";

/**
 * Quick start example:
 * 
 * import { todosCollection, usersCollection } from '@/data-access-layer';
 * import { createLiveQueryCollection } from '@tanstack/react-db';
 * import { eq } from '@tanstack/db';
 * 
 * // Create a live query that joins todos with users
 * const todosWithUsers = createLiveQueryCollection({
 *   query: (q) =>
 *     q.from({ todo: todosCollection, user: usersCollection })
 *      .where(({ todo, user }) => eq(todo.userId, user.id))
 *      .select(({ todo, user }) => ({ ...todo, user }))
 * });
 * 
 * // Use in React component
 * const { data: todos } = useTodos(todosWithUsers);
 */
