import { DetoxChallenge } from '../domain/DetoxChallenge.js';
/**
 * Encapsulates Digital Detox offline challenge retrieval.
 */
export class DetoxService {
    #store;
    constructor(store) {
        this.#store = store;
    }
    async listChallenges() {
        const records = await this.#store.readAll();
        return records.map((dto) => DetoxChallenge.rehydrate(dto).toDTO());
    }
}
