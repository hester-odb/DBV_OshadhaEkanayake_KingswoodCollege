import { DigitalCharter, DigitalCharterDTO } from '../domain/DigitalCharter.js';
import { NotFoundError } from '../domain/errors.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';

/**
 * Encapsulates Digital Rules Charter creation and retrieval.
 */
export class CharterService {
  readonly #store: JsonCollectionStore<DigitalCharterDTO>;

  constructor(store: JsonCollectionStore<DigitalCharterDTO>) {
    this.#store = store;
  }

  async createCharter(input: {
    ownerAlias: string;
    rules: Array<{ category: string; statement: string }>;
  }): Promise<DigitalCharterDTO> {
    const charter = DigitalCharter.create(input);
    const dto = charter.toDTO();

    await this.#store.replaceAll((existing) => [dto, ...existing].slice(0, 100));
    return dto;
  }

  async getByShareCode(shareCode: string): Promise<DigitalCharterDTO> {
    const normalized = shareCode.trim().toUpperCase();
    const charters = await this.#store.readAll();
    const match = charters.find((item) => item.shareCode.toUpperCase() === normalized);
    if (!match) {
      throw new NotFoundError(`No Digital Charter found for code "${normalized}".`);
    }
    return DigitalCharter.rehydrate(match).toDTO();
  }
}
