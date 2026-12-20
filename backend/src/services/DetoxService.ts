import { DetoxChallenge, DetoxChallengeDTO } from '../domain/DetoxChallenge.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';

/**
 * Encapsulates Digital Detox offline challenge retrieval.
 */
export class DetoxService {
  readonly #store: JsonCollectionStore<DetoxChallengeDTO>;

  constructor(store: JsonCollectionStore<DetoxChallengeDTO>) {
    this.#store = store;
  }

  async listChallenges(): Promise<DetoxChallengeDTO[]> {
    const records = await this.#store.readAll();
    return records.map((dto) => DetoxChallenge.rehydrate(dto).toDTO());
  }
}
