import path from 'node:path';

export interface ServerConfigSnapshot {
  readonly port: number;
  readonly corsOrigin: string;
  readonly dataDir: string;
  readonly nodeEnv: string;
}

/**
 * Encapsulates runtime server configuration with validated, read-only accessors.
 */
export class ServerConfig {
  readonly #port: number;
  readonly #corsOrigin: string;
  readonly #dataDir: string;
  readonly #nodeEnv: string;

  constructor(env: NodeJS.ProcessEnv = process.env, baseDir: string = process.cwd()) {
    const parsedPort = Number(env.PORT ?? 4000);
    if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
      throw new Error(`Invalid PORT configuration: ${env.PORT}`);
    }

    this.#port = parsedPort;
    this.#corsOrigin = env.CORS_ORIGIN?.trim() || 'http://localhost:5173';
    this.#dataDir = path.resolve(baseDir, env.DATA_DIR?.trim() || 'data');
    this.#nodeEnv = env.NODE_ENV?.trim() || 'development';
  }

  get port(): number {
    return this.#port;
  }

  get corsOrigin(): string {
    return this.#corsOrigin;
  }

  get dataDir(): string {
    return this.#dataDir;
  }

  get nodeEnv(): string {
    return this.#nodeEnv;
  }

  toSnapshot(): ServerConfigSnapshot {
    return Object.freeze({
      port: this.#port,
      corsOrigin: this.#corsOrigin,
      dataDir: this.#dataDir,
      nodeEnv: this.#nodeEnv,
    });
  }
}
