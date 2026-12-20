export interface ServerConfigSnapshot {
    readonly port: number;
    readonly corsOrigin: string;
    readonly dataDir: string;
    readonly nodeEnv: string;
}
/**
 * Encapsulates runtime server configuration with validated, read-only accessors.
 */
export declare class ServerConfig {
    #private;
    constructor(env?: NodeJS.ProcessEnv, baseDir?: string);
    get port(): number;
    get corsOrigin(): string;
    get dataDir(): string;
    get nodeEnv(): string;
    toSnapshot(): ServerConfigSnapshot;
}
