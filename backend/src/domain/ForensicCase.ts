export type ForensicMedium = 'email' | 'sms' | 'news';

export interface ForensicSegmentDTO {
  readonly id: string;
  readonly label: string;
  readonly text: string;
}

export interface ForensicClueDTO {
  readonly segmentId: string;
  readonly reason: string;
}

export interface ForensicCaseRecord {
  readonly id: string;
  readonly title: string;
  readonly medium: ForensicMedium;
  readonly difficulty: 'starter' | 'intermediate' | 'advanced';
  readonly senderOrSource: string;
  readonly subjectOrHeadline: string;
  readonly timestampLabel: string;
  readonly segments: readonly ForensicSegmentDTO[];
  readonly clues: readonly ForensicClueDTO[];
  readonly takeaway: string;
}

export interface PublicForensicCaseDTO {
  readonly id: string;
  readonly title: string;
  readonly medium: ForensicMedium;
  readonly difficulty: 'starter' | 'intermediate' | 'advanced';
  readonly senderOrSource: string;
  readonly subjectOrHeadline: string;
  readonly timestampLabel: string;
  readonly segments: readonly ForensicSegmentDTO[];
  readonly clueCount: number;
}

export interface ForensicEvaluationResult {
  readonly caseId: string;
  readonly accuracyPercent: number;
  readonly truePositives: readonly string[];
  readonly falsePositives: readonly string[];
  readonly missedClues: readonly ForensicClueDTO[];
  readonly allClues: readonly ForensicClueDTO[];
  readonly takeaway: string;
}

/**
 * Encapsulates a "Think Before You Click" forensic case.
 * Answer keys remain private inside the entity and are never leaked in public DTOs.
 */
export class ForensicCase {
  readonly #record: ForensicCaseRecord;

  private constructor(record: ForensicCaseRecord) {
    this.#record = record;
  }

  static rehydrate(record: ForensicCaseRecord): ForensicCase {
    return new ForensicCase(record);
  }

  get id(): string {
    return this.#record.id;
  }

  toPublicDTO(): PublicForensicCaseDTO {
    return Object.freeze({
      id: this.#record.id,
      title: this.#record.title,
      medium: this.#record.medium,
      difficulty: this.#record.difficulty,
      senderOrSource: this.#record.senderOrSource,
      subjectOrHeadline: this.#record.subjectOrHeadline,
      timestampLabel: this.#record.timestampLabel,
      segments: this.#record.segments.map((seg) => Object.freeze({ ...seg })),
      clueCount: this.#record.clues.length,
    });
  }

  evaluateSelection(selectedSegmentIds: readonly string[]): ForensicEvaluationResult {
    const validSegmentIds = new Set(this.#record.segments.map((s) => s.id));
    const uniqueSelected = Array.from(new Set(selectedSegmentIds)).filter((id) =>
      validSegmentIds.has(id)
    );
    const clueMap = new Map(this.#record.clues.map((c) => [c.segmentId, c]));

    const truePositives = uniqueSelected.filter((id) => clueMap.has(id));
    const falsePositives = uniqueSelected.filter((id) => !clueMap.has(id));
    const missedClues = this.#record.clues.filter((c) => !uniqueSelected.includes(c.segmentId));

    const totalClues = this.#record.clues.length;
    const rawScore =
      totalClues === 0
        ? 100
        : Math.max(0, Math.round(((truePositives.length - falsePositives.length * 0.5) / totalClues) * 100));

    return Object.freeze({
      caseId: this.#record.id,
      accuracyPercent: Math.min(100, rawScore),
      truePositives,
      falsePositives,
      missedClues: missedClues.map((c) => Object.freeze({ ...c })),
      allClues: this.#record.clues.map((c) => Object.freeze({ ...c })),
      takeaway: this.#record.takeaway,
    });
  }
}
