import path from 'node:path';
/**
 * Encapsulates runtime server configuration with validated, read-only accessors.
 */
export class ServerConfig {
    #port;
    #corsOrigin;
    #dataDir;
    #nodeEnv;
    constructor(env = process.env, baseDir = process.cwd()) {
        const parsedPort = Number(env.PORT ?? 4000);
        if (!Number.isInteger(parsedPort) || parsedPort < 1 || parsedPort > 65535) {
            throw new Error(`Invalid PORT configuration: ${env.PORT}`);
        }
        this.#port = parsedPort;
        this.#corsOrigin = env.CORS_ORIGIN?.trim() || 'http://localhost:5173';
        this.#dataDir = path.resolve(baseDir, env.DATA_DIR?.trim() || 'data');
        this.#nodeEnv = env.NODE_ENV?.trim() || 'development';
    }
    get port() {
        return this.#port;
    }
    get corsOrigin() {
        return this.#corsOrigin;
    }
    get dataDir() {
        return this.#dataDir;
    }
    get nodeEnv() {
        return this.#nodeEnv;
    }
    toSnapshot() {
        return Object.freeze({
            port: this.#port,
            corsOrigin: this.#corsOrigin,
            dataDir: this.#dataDir,
            nodeEnv: this.#nodeEnv,
        });
    }
}
