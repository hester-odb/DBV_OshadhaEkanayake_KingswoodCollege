import fs from 'node:fs/promises';
import path from 'node:path';
/**
 * Encapsulates atomic JSON file persistence with serialized writes and defensive cloning.
 */
export class JsonCollectionStore {
    #filePath;
    #seedFactory;
    #writeQueue = Promise.resolve();
    #cache = null;
    constructor(filePath, seedFactory) {
        this.#filePath = filePath;
        this.#seedFactory = seedFactory;
    }
    async readAll() {
        const items = await this.#ensureLoaded();
        return structuredClone(items);
    }
    async replaceAll(updater) {
        let updatedSnapshot = [];
        const task = this.#writeQueue.then(async () => {
            const current = structuredClone(await this.#ensureLoaded());
            const next = updater(current);
            await this.#persistAtomic(next);
            this.#cache = structuredClone(next);
            updatedSnapshot = structuredClone(next);
        });
        this.#writeQueue = task.catch(() => undefined);
        await task;
        return updatedSnapshot;
    }
    async #ensureLoaded() {
        if (this.#cache !== null) {
            return this.#cache;
        }
        await fs.mkdir(path.dirname(this.#filePath), { recursive: true });
        try {
            const raw = await fs.readFile(this.#filePath, 'utf8');
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) {
                throw new Error('Corrupted JSON collection format');
            }
            this.#cache = parsed;
            return this.#cache;
        }
        catch (error) {
            const isMissing = error?.code === 'ENOENT';
            if (!isMissing) {
                throw error;
            }
            const seeded = this.#seedFactory();
            await this.#persistAtomic(seeded);
            this.#cache = structuredClone(seeded);
            return this.#cache;
        }
    }
    async #persistAtomic(items) {
        const dir = path.dirname(this.#filePath);
        await fs.mkdir(dir, { recursive: true });
        const tempPath = `${this.#filePath}.${process.pid}.${Date.now()}.tmp`;
        await fs.writeFile(tempPath, JSON.stringify(items, null, 2), 'utf8');
        await fs.rename(tempPath, this.#filePath);
    }
}
