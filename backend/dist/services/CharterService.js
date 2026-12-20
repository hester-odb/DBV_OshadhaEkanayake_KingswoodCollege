import { DigitalCharter } from '../domain/DigitalCharter.js';
import { NotFoundError } from '../domain/errors.js';
/**
 * Encapsulates Digital Rules Charter creation and retrieval.
 */
export class CharterService {
    #store;
    constructor(store) {
        this.#store = store;
    }
    async createCharter(input) {
        const charter = DigitalCharter.create(input);
        const dto = charter.toDTO();
        await this.#store.replaceAll((existing) => [dto, ...existing].slice(0, 100));
        return dto;
    }
    async getByShareCode(shareCode) {
        const normalized = shareCode.trim().toUpperCase();
        const charters = await this.#store.readAll();
        const match = charters.find((item) => item.shareCode.toUpperCase() === normalized);
        if (!match) {
            throw new NotFoundError(`No Digital Charter found for code "${normalized}".`);
        }
        return DigitalCharter.rehydrate(match).toDTO();
    }
}
