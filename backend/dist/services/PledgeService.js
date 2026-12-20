import { NotFoundError } from '../domain/errors.js';
import { KindnessPledge } from '../domain/KindnessPledge.js';
/**
 * Encapsulates community Kindness Wall pledge operations.
 */
export class PledgeService {
    #store;
    constructor(store) {
        this.#store = store;
    }
    async listPledges() {
        const items = await this.#store.readAll();
        return items
            .map((dto) => KindnessPledge.rehydrate(dto).toDTO())
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
    async createPledge(input) {
        const pledge = KindnessPledge.create(input);
        const dto = pledge.toDTO();
        await this.#store.replaceAll((existing) => [dto, ...existing].slice(0, 80));
        return dto;
    }
    async cheerPledge(id) {
        let updated = null;
        await this.#store.replaceAll((existing) => existing.map((item) => {
            if (item.id !== id) {
                return item;
            }
            const entity = KindnessPledge.rehydrate(item);
            entity.cheer();
            updated = entity.toDTO();
            return updated;
        }));
        if (!updated) {
            throw new NotFoundError(`Kindness pledge "${id}" not found.`);
        }
        return updated;
    }
}
