/**
 * HTTP Client Abstraction
 * Provides a wrapper around fetch with common functionality
 */

export interface RequestConfig {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: unknown;
  params?: Record<string, string | number | boolean>;
}

export interface ResponseData<T> {
  data: T;
  status: number;
  statusText: string;
}

/**
 * HTTP Client Class
 * Abstracts fetch calls with error handling and common configurations
 */
export class HttpClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;

  constructor(baseUrl: string = "", defaultHeaders: Record<string, string> = {}) {
    this.baseUrl = baseUrl;
    this.defaultHeaders = {
      "Content-Type": "application/json",
      ...defaultHeaders,
    };
  }

  /**
   * Build full URL with query parameters
   */
  private buildUrl(endpoint: string, params?: Record<string, string | number | boolean>): string {
    const url = new URL(endpoint, this.baseUrl);

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        url.searchParams.append(key, String(value));
      });
    }

    return url.toString();
  }

  /**
   * Make a GET request
   */
  async get<T>(endpoint: string, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "GET",
    });
  }

  /**
   * Make a POST request
   */
  async post<T>(endpoint: string, body?: unknown, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "POST",
      body,
    });
  }

  /**
   * Make a PUT request
   */
  async put<T>(endpoint: string, body?: unknown, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PUT",
      body,
    });
  }

  /**
   * Make a PATCH request
   */
  async patch<T>(endpoint: string, body?: unknown, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PATCH",
      body,
    });
  }

  /**
   * Make a DELETE request
   */
  async delete<T>(endpoint: string, config?: RequestConfig): Promise<ResponseData<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "DELETE",
    });
  }

  /**
   * Core request method
   */
  private async request<T>(endpoint: string, config: RequestConfig): Promise<ResponseData<T>> {
    const url = this.buildUrl(endpoint, config.params);
    const method = config.method || "GET";
    const headers = {
      ...this.defaultHeaders,
      ...config.headers,
    };

    const fetchConfig: RequestInit = {
      method,
      headers,
    };

    if (config.body && (method === "POST" || method === "PUT" || method === "PATCH")) {
      fetchConfig.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, fetchConfig);

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();

      return {
        data: data as T,
        status: response.status,
        statusText: response.statusText,
      };
    } catch (error) {
      throw new Error(
        `HTTP Request failed: ${error instanceof Error ? error.message : "Unknown error"}`
      );
    }
  }

  /**
   * Set a default header
   */
  setDefaultHeader(key: string, value: string): void {
    this.defaultHeaders[key] = value;
  }

  /**
   * Remove a default header
   */
  removeDefaultHeader(key: string): void {
    delete this.defaultHeaders[key];
  }

  /**
   * Get all default headers
   */
  getDefaultHeaders(): Record<string, string> {
    return { ...this.defaultHeaders };
  }

  /**
   * Update base URL
   */
  setBaseUrl(baseUrl: string): void {
    this.baseUrl = baseUrl;
  }
}
