/**
 * Collection Manager
 * Handles normalized collections with query-driven on-demand fetching
 */

export interface Collection<T> {
  data: Map<number, T>;
  loading: Set<number>;
  error: Map<number, Error>;
}

export type CollectionKey = "users" | "todos";

/**
 * Query-driven collection system
 * Automatically fetches missing items when accessed via join
 */
export class CollectionManager {
  private collections: Map<CollectionKey, Collection<unknown>> = new Map();
  private fetchFunctions: Map<CollectionKey, (id: number) => Promise<unknown>> = new Map();
  private listFetchFunctions: Map<CollectionKey, (limit?: number, skip?: number) => Promise<unknown[]>> =
    new Map();

  constructor() {
    this.initializeCollections();
  }

  /**
   * Initialize empty collections
   */
  private initializeCollections(): void {
    const keys: CollectionKey[] = ["users", "todos"];
    keys.forEach((key) => {
      this.collections.set(key, {
        data: new Map(),
        loading: new Set(),
        error: new Map(),
      });
    });
  }

  /**
   * Register a fetch function for a collection
   */
  registerFetchFunction<T>(
    key: CollectionKey,
    fetchFn: (id: number) => Promise<T>
  ): void {
    this.fetchFunctions.set(key, fetchFn);
  }

  /**
   * Register a list fetch function for a collection
   */
  registerListFetchFunction<T>(
    key: CollectionKey,
    fetchFn: (limit?: number, skip?: number) => Promise<T[]>
  ): void {
    this.listFetchFunctions.set(key, fetchFn);
  }

  /**
   * Fetch all items for a collection
   */
  async fetchAll<T extends { id: number }>(key: CollectionKey, limit?: number, skip?: number): Promise<T[]> {
    const listFetch = this.listFetchFunctions.get(key);
    if (!listFetch) {
      throw new Error(`No list fetch function registered for ${key}`);
    }

    const items = (await listFetch(limit, skip)) as T[];
    const collection = this.collections.get(key)!;

    items.forEach((item) => {
      collection.data.set(item.id, item);
    });

    return items;
  }

  /**
   * Get an item from collection, fetching on-demand if not found
   * This is the key to handling N+1 queries - missing items are fetched automatically
   */
  async get<T>(key: CollectionKey, id: number): Promise<T | undefined> {
    const collection = this.collections.get(key);
    if (!collection) {
      throw new Error(`Collection ${key} not found`);
    }

    // If already in collection, return it
    if (collection.data.has(id)) {
      return collection.data.get(id) as T;
    }

    // If already loading, wait for it
    if (collection.loading.has(id)) {
      // Wait for loading to complete
      return new Promise((resolve) => {
        const checkInterval = setInterval(() => {
          if (!collection.loading.has(id)) {
            clearInterval(checkInterval);
            resolve(collection.data.get(id) as T);
          }
        }, 50);
      });
    }

    // Fetch on-demand
    const fetchFn = this.fetchFunctions.get(key);
    if (!fetchFn) {
      throw new Error(`No fetch function registered for ${key}`);
    }

    collection.loading.add(id);

    try {
      const item = await fetchFn(id);
      collection.data.set(id, item);
      collection.error.delete(id);
      return item as T;
    } catch (error) {
      collection.error.set(id, error instanceof Error ? error : new Error(String(error)));
      return undefined;
    } finally {
      collection.loading.delete(id);
    }
  }

  /**
   * Get multiple items, fetching missing ones on-demand
   */
  async getMany<T>(key: CollectionKey, ids: number[]): Promise<(T | undefined)[]> {
    return Promise.all(ids.map((id) => this.get<T>(key, id)));
  }

  /**
   * Add items to a collection
   */
  addItems<T extends { id: number }>(key: CollectionKey, items: T[]): void {
    const collection = this.collections.get(key);
    if (!collection) {
      throw new Error(`Collection ${key} not found`);
    }

    items.forEach((item) => {
      collection.data.set(item.id, item);
      collection.error.delete(item.id);
    });
  }

  /**
   * Clear a collection
   */
  clearCollection(key: CollectionKey): void {
    const collection = this.collections.get(key);
    if (collection) {
      collection.data.clear();
      collection.error.clear();
      collection.loading.clear();
    }
  }

  /**
   * Get all items in a collection
   */
  getAllItems<T extends { id: number }>(key: CollectionKey): T[] {
    const collection = this.collections.get(key);
    return collection ? (Array.from(collection.data.values()) as T[]) : [];
  }

  /**
   * Get collection stats (for debugging)
   */
  getStats(key: CollectionKey): { total: number; loading: number; errors: number } {
    const collection = this.collections.get(key);
    if (!collection) return { total: 0, loading: 0, errors: 0 };

    return {
      total: collection.data.size,
      loading: collection.loading.size,
      errors: collection.error.size,
    };
  }

  /**
   * Check if item exists in collection
   */
  has(key: CollectionKey, id: number): boolean {
    const collection = this.collections.get(key);
    return collection ? collection.data.has(id) : false;
  }

  /**
   * Join/merge collections based on a foreign key
   * Returns items from first collection with joined data from second collection
   */
  async join<T extends { id: number }, U extends { id: number }>(
    primaryKey: CollectionKey,
    foreignKey: CollectionKey,
    foreignKeyField: string,
    transformer?: (item: T, joined: U | undefined) => Record<string, unknown>
  ): Promise<Array<T & Record<string, unknown>>> {
    const primaryCollection = this.collections.get(primaryKey);
    if (!primaryCollection) {
      throw new Error(`Collection ${primaryKey} not found`);
    }

    const items = Array.from(primaryCollection.data.values()) as T[];
    const results: Array<T & Record<string, unknown>> = [];

    for (const item of items) {
      const foreignId = (item as unknown as Record<string, unknown>)[foreignKeyField];
      if (!foreignId) {
        results.push({ ...item, [foreignKey]: undefined });
        continue;
      }

      // This is where query-driven sync shines:
      // If the foreign item isn't loaded, it fetches it on-demand
      const joinedData = await this.get<U>(foreignKey, foreignId as number);

      if (transformer) {
        results.push(transformer(item, joinedData) as T & Record<string, unknown>);
      } else {
        results.push({ ...item, [foreignKey]: joinedData });
      }
    }

    return results;
  }
}

/**
 * Singleton instance
 */
export const collectionManager = new CollectionManager();
