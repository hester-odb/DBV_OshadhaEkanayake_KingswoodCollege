export class ApiError extends Error {
  readonly #status: number;
  readonly #code: string;

  constructor(message: string, status: number, code: string) {
    super(message);
    this.name = 'ApiError';
    this.#status = status;
    this.#code = code;
  }

  get status(): number {
    return this.#status;
  }

  get code(): string {
    return this.#code;
  }
}

function resolveDefaultBaseUrl(): string {
  if (typeof window === 'undefined') return '/api/v1';
  if (window.location.protocol === 'file:') {
    return 'http://localhost:4000/api/v1';
  }
  if (window.location.port === '5173') {
    return '/api/v1';
  }
  return 'http://localhost:4000/api/v1';
}

/**
 * Encapsulates HTTP transport, timeouts, and error normalization.
 */
export class ApiClient {
  readonly #baseUrl: string;
  readonly #timeoutMs: number;

  constructor(baseUrl: string = resolveDefaultBaseUrl(), timeoutMs: number = 1800) {
    this.#baseUrl = baseUrl.replace(/\/$/, '');
    this.#timeoutMs = timeoutMs;
  }

  async get<T>(path: string): Promise<T> {
    return this.#request<T>('GET', path);
  }

  async post<T>(path: string, body: unknown): Promise<T> {
    return this.#request<T>('POST', path, body);
  }

  async patch<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>('PATCH', path, body);
  }

  async #request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), this.#timeoutMs);

    try {
      const response = await fetch(`${this.#baseUrl}${path}`, {
        method,
        headers: body !== undefined ? { 'Content-Type': 'application/json' } : undefined,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal: controller.signal,
      });

      const payload = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message =
          payload?.error?.message || `Request failed with status ${response.status}`;
        const code = payload?.error?.code || 'HTTP_ERROR';
        throw new ApiError(message, response.status, code);
      }

      return payload as T;
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      if ((error as Error)?.name === 'AbortError') {
        throw new ApiError('The server took too long to respond.', 408, 'TIMEOUT');
      }
      throw new ApiError(
        'RESILIA backend service unreachable.',
        0,
        'NETWORK_ERROR'
      );
    } finally {
      window.clearTimeout(timer);
    }
  }
}
