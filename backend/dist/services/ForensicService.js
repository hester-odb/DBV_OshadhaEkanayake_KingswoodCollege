import { NotFoundError, ValidationError } from '../domain/errors.js';
import { ForensicCase, } from '../domain/ForensicCase.js';
/**
 * Encapsulates scam & fake-news forensic retrieval and verification.
 */
export class ForensicService {
    #store;
    constructor(store) {
        this.#store = store;
    }
    async listCases() {
        const records = await this.#store.readAll();
        return records.map((record) => ForensicCase.rehydrate(record).toPublicDTO());
    }
    async verifyCase(caseId, selectedSegmentIds) {
        if (!Array.isArray(selectedSegmentIds)) {
            throw new ValidationError('selectedSegmentIds must be an array of segment identifiers.');
        }
        const sanitizedIds = selectedSegmentIds.map((item) => String(item));
        const records = await this.#store.readAll();
        const record = records.find((c) => c.id === caseId);
        if (!record) {
            throw new NotFoundError(`Forensic case "${caseId}" not found.`);
        }
        return ForensicCase.rehydrate(record).evaluateSelection(sanitizedIds);
    }
}
