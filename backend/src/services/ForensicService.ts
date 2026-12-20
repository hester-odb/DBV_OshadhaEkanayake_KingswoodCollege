import { NotFoundError, ValidationError } from '../domain/errors.js';
import {
  ForensicCase,
  ForensicCaseRecord,
  ForensicEvaluationResult,
  PublicForensicCaseDTO,
} from '../domain/ForensicCase.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';

/**
 * Encapsulates scam & fake-news forensic retrieval and verification.
 */
export class ForensicService {
  readonly #store: JsonCollectionStore<ForensicCaseRecord>;

  constructor(store: JsonCollectionStore<ForensicCaseRecord>) {
    this.#store = store;
  }

  async listCases(): Promise<PublicForensicCaseDTO[]> {
    const records = await this.#store.readAll();
    return records.map((record) => ForensicCase.rehydrate(record).toPublicDTO());
  }

  async verifyCase(
    caseId: string,
    selectedSegmentIds: unknown
  ): Promise<ForensicEvaluationResult> {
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
