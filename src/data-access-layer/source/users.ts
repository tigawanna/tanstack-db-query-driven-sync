import { HttpClient } from "../../utils/http-client";

/**
 * DummyJSON User Class
 * Lightweight user representation from https://dummyjson.com/docs/users
 */
export class User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;

  constructor(id: number, firstName: string, lastName: string, email: string) {
    this.id = id;
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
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
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
    };
  }

  static fromJSON(data: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
  }): User {
    return new User(data.id, data.firstName, data.lastName, data.email);
  }
}

/**
 * User API Service
 * Handles all user-related API calls to DummyJSON
 */
export class UserAPI {
  private static readonly httpClient = new HttpClient("https://dummyjson.com");

  /**
   * Get all users with pagination
   */
  static async getAll(limit: number = 30, skip: number = 0): Promise<User[]> {
    interface UserResponse {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
    }
    interface UsersResponse {
      users: UserResponse[];
    }
    const response = await this.httpClient.get<UsersResponse>("/users", {
      params: { limit, skip },
    });
    return response.data.users.map((u: UserResponse) =>
      new User(u.id, u.firstName, u.lastName, u.email)
    );
  }

  /**
   * Get a single user by ID
   */
  static async getById(id: number): Promise<User> {
    const response = await this.httpClient.get<User>(`/users/${id}`);
    const data = response.data as unknown as { id: number; firstName: string; lastName: string; email: string };
    return new User(data.id, data.firstName, data.lastName, data.email);
  }

  /**
   * Search users by query
   */
  static async search(query: string): Promise<User[]> {
    interface UserResponse {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
    }
    interface UsersResponse {
      users: UserResponse[];
    }
    const response = await this.httpClient.get<UsersResponse>("/users/search", {
      params: { q: query },
    });
    return response.data.users.map((u: UserResponse) =>
      new User(u.id, u.firstName, u.lastName, u.email)
    );
  }

  /**
   * Create a new user
   */
  static async create(user: User): Promise<User> {
    const response = await this.httpClient.post<User>("/users/add", user.toJSON());
    const data = response.data as unknown as { id: number; firstName: string; lastName: string; email: string };
    return new User(data.id, data.firstName, data.lastName, data.email);
  }

  /**
   * Update an existing user
   */
  static async update(id: number, user: Partial<User>): Promise<User> {
    const response = await this.httpClient.put<User>(`/users/${id}`, user);
    const data = response.data as unknown as { id: number; firstName: string; lastName: string; email: string };
    return new User(data.id, data.firstName, data.lastName, data.email);
  }

  /**
   * Delete a user
   */
  static async delete(id: number): Promise<{ isDeleted: boolean; deletedOn: string }> {
    const response = await this.httpClient.delete<{ isDeleted: boolean; deletedOn: string }>(`/users/${id}`);
    return response.data;
  }
}

