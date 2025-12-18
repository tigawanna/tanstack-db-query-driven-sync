import { HttpClient } from "../../utils/http-client";

/**
 * Note Class
 * Represents a note with collaborator IDs
 */
export class Note {
  id: number;
  title: string;
  content: string;
  collaboratorIds: number[]; // Array of user IDs who are collaborators
  createdAt: string;

  constructor(
    id: number,
    title: string,
    content: string,
    collaboratorIds: number[],
    createdAt: string
  ) {
    this.id = id;
    this.title = title;
    this.content = content;
    this.collaboratorIds = collaboratorIds;
    this.createdAt = createdAt;
  }

  toJSON() {
    return {
      id: this.id,
      title: this.title,
      content: this.content,
      collaboratorIds: this.collaboratorIds,
      createdAt: this.createdAt,
    };
  }

  static fromJSON(data: {
    id: number;
    title: string;
    content: string;
    collaboratorIds: number[];
    createdAt: string;
  }): Note {
    return new Note(
      data.id,
      data.title,
      data.content,
      data.collaboratorIds,
      data.createdAt
    );
  }
}

/**
 * Note API Service
 * Simulates fetching notes with collaborator IDs
 */
export class NoteAPI {
  private static readonly httpClient = new HttpClient("https://dummyjson.com");

  /**
   * Get all notes with pagination
   * Maps posts to notes with random collaborator IDs
   */
  static async getAll(limit: number = 50, skip: number = 0): Promise<Note[]> {
    interface PostResponse {
      id: number;
      title: string;
      body: string;
      userId: number;
    }
    interface PostsResponse {
      posts: PostResponse[];
    }
    
    const response = await this.httpClient.get<PostsResponse>("/posts", {
      params: { limit, skip },
    });
    
    // Map posts to notes with random collaborator IDs
    return response.data.posts.map((post: PostResponse) => {
      // Generate 1-3 random collaborator IDs
      const numCollaborators = Math.floor(Math.random() * 3) + 1;
      const collaboratorIds = Array.from(
        { length: numCollaborators },
        () => Math.floor(Math.random() * 100) + 1 // Random IDs from 1-100
      );
      
      return new Note(
        post.id,
        post.title,
        post.body,
        collaboratorIds,
        new Date().toISOString()
      );
    });
  }

  /**
   * Get a single note by ID
   */
  static async getById(id: number): Promise<Note> {
    const response = await this.httpClient.get<{
      id: number;
      title: string;
      body: string;
      userId: number;
    }>(`/posts/${id}`);
    
    const post = response.data;
    const numCollaborators = Math.floor(Math.random() * 3) + 1;
    const collaboratorIds = Array.from(
      { length: numCollaborators },
      () => Math.floor(Math.random() * 100) + 1
    );
    
    return new Note(
      post.id,
      post.title,
      post.body,
      collaboratorIds,
      new Date().toISOString()
    );
  }

  /**
   * Create a new note
   */
  static async create(note: Partial<Note>): Promise<Note> {
    const response = await this.httpClient.post<Note>("/posts/add", note);
    return Note.fromJSON(response.data as unknown as {
      id: number;
      title: string;
      content: string;
      collaboratorIds: number[];
      createdAt: string;
    });
  }

  /**
   * Update a note
   */
  static async update(id: number, note: Partial<Note>): Promise<Note> {
    const response = await this.httpClient.put<Note>(`/posts/${id}`, note);
    return Note.fromJSON(response.data as unknown as {
      id: number;
      title: string;
      content: string;
      collaboratorIds: number[];
      createdAt: string;
    });
  }

  /**
   * Delete a note
   */
  static async delete(id: number): Promise<{ id: number; isDeleted: boolean }> {
    const response = await this.httpClient.delete<{ id: number; isDeleted: boolean }>(
      `/posts/${id}`
    );
    return response.data;
  }
}
