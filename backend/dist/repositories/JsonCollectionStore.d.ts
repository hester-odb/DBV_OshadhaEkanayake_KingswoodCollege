/**
 * Encapsulates atomic JSON file persistence with serialized writes and defensive cloning.
 */
export declare class JsonCollectionStore<T> {
    #private;
    constructor(filePath: string, seedFactory: () => T[]);
    readAll(): Promise<T[]>;
    replaceAll(updater: (current: T[]) => T[]): Promise<T[]>;
}
