import { HttpClient } from "../../utils/http-client";

/**
 * DummyJSON Todo Class
 * Lightweight todo representation from https://dummyjson.com/docs/todos
 */
export class Todo {
  id: number;
  todo: string;
  completed: boolean;
  userId: number;

  constructor(id: number, todo: string, completed: boolean, userId: number) {
    this.id = id;
    this.todo = todo;
    this.completed = completed;
    this.userId = userId;
  }

  getTodo(): string {
    return this.todo;
  }

  setTodo(todo: string): void {
    this.todo = todo;
  }

  isCompleted(): boolean {
    return this.completed;
  }

  toggleComplete(): void {
    this.completed = !this.completed;
  }

  setCompleted(completed: boolean): void {
    this.completed = completed;
  }

  delete(): { id: number; isDeleted: boolean; deletedOn: string } {
    return {
      id: this.id,
      isDeleted: true,
      deletedOn: new Date().toISOString(),
    };
  }

  toJSON() {
    return {
      id: this.id,
      todo: this.todo,
      completed: this.completed,
      userId: this.userId,
    };
  }

  static fromJSON(data: {
    id: number;
    todo: string;
    completed: boolean;
    userId: number;
  }): Todo {
    return new Todo(data.id, data.todo, data.completed, data.userId);
  }
}

/**
 * Todo API Service
 * Handles all todo-related API calls to DummyJSON
 */
export class TodoAPI {
  private static readonly httpClient = new HttpClient("https://dummyjson.com");

  /**
   * Get all todos with pagination
   */
  static async getAll(limit: number = 30, skip: number = 0): Promise<Todo[]> {
    interface TodoResponse {
      id: number;
      todo: string;
      completed: boolean;
      userId: number;
    }
    interface TodosResponse {
      todos: TodoResponse[];
    }
    const response = await this.httpClient.get<TodosResponse>("/todos", {
      params: { limit, skip },
    });
    return response.data.todos.map((t: TodoResponse) =>
      new Todo(t.id, t.todo, t.completed, t.userId)
    );
  }

  /**
   * Get a single todo by ID
   */
  static async getById(id: number): Promise<Todo> {
    const response = await this.httpClient.get<Todo>(`/todos/${id}`);
    const data = response.data as unknown as { id: number; todo: string; completed: boolean; userId: number };
    return new Todo(data.id, data.todo, data.completed, data.userId);
  }

  /**
   * Get todos by user ID
   */
  static async getByUserId(userId: number): Promise<Todo[]> {
    interface TodoResponse {
      id: number;
      todo: string;
      completed: boolean;
      userId: number;
    }
    interface TodosResponse {
      todos: TodoResponse[];
    }
    const response = await this.httpClient.get<TodosResponse>(`/todos/user/${userId}`);
    return response.data.todos.map((t: TodoResponse) =>
      new Todo(t.id, t.todo, t.completed, t.userId)
    );
  }

  /**
   * Get a random todo
   */
  static async getRandom(): Promise<Todo> {
    const response = await this.httpClient.get<Todo>("/todos/random");
    const data = response.data as unknown as { id: number; todo: string; completed: boolean; userId: number };
    return new Todo(data.id, data.todo, data.completed, data.userId);
  }

  /**
   * Create a new todo
   */
  static async create(todo: Todo): Promise<Todo> {
    const response = await this.httpClient.post<Todo>("/todos/add", todo.toJSON());
    const data = response.data as unknown as { id: number; todo: string; completed: boolean; userId: number };
    return new Todo(data.id, data.todo, data.completed, data.userId);
  }

  /**
   * Update an existing todo
   */
  static async update(id: number, todo: Partial<Todo>): Promise<Todo> {
    const response = await this.httpClient.put<Todo>(`/todos/${id}`, todo);
    const data = response.data as unknown as { id: number; todo: string; completed: boolean; userId: number };
    return new Todo(data.id, data.todo, data.completed, data.userId);
  }

  /**
   * Delete a todo
   */
  static async delete(id: number): Promise<{ isDeleted: boolean; deletedOn: string }> {
    const response = await this.httpClient.delete<{ isDeleted: boolean; deletedOn: string }>(`/todos/${id}`);
    return response.data;
  }
}

