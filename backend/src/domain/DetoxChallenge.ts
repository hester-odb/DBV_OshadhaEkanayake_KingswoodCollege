export interface DetoxChallengeDTO {
  readonly id: string;
  readonly title: string;
  readonly durationMinutes: number;
  readonly category: 'mindfulness' | 'movement' | 'connection' | 'creativity';
  readonly steps: readonly string[];
  readonly benefit: string;
}

/**
 * Encapsulates an offline "Digital Detox" challenge.
 */
export class DetoxChallenge {
  readonly #dto: DetoxChallengeDTO;

  private constructor(dto: DetoxChallengeDTO) {
    this.#dto = Object.freeze({
      ...dto,
      steps: Object.freeze([...dto.steps]),
    });
  }

  static rehydrate(dto: DetoxChallengeDTO): DetoxChallenge {
    return new DetoxChallenge(dto);
  }

  toDTO(): DetoxChallengeDTO {
    return Object.freeze({
      ...this.#dto,
      steps: [...this.#dto.steps],
    });
  }
}
