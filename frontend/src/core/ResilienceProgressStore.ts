import { PillarId, PILLAR_CATALOG } from './pillarCatalog';

export interface PillarProgress {
  readonly completed: boolean;
  readonly score: number;
  readonly summary: string;
}

export interface ResilienceProgressSnapshot {
  readonly overallScore: number;
  readonly completedCount: number;
  readonly totalPillars: number;
  readonly pillars: Readonly<Record<PillarId, PillarProgress>>;
}

type ProgressListener = (snapshot: ResilienceProgressSnapshot) => void;

const STORAGE_KEY = 'resilia.progress.v1';

function createInitialRecord(): Record<PillarId, PillarProgress> {
  return {
    'digital-rules': { completed: false, score: 0, summary: 'Not started yet' },
    'kindness-lab': { completed: false, score: 0, summary: 'Not started yet' },
    'screen-balance': { completed: false, score: 0, summary: 'Not started yet' },
    'scam-forensics': { completed: false, score: 0, summary: 'Not started yet' },
    'password-vault': { completed: false, score: 0, summary: 'Not started yet' },
    'digital-detox': { completed: false, score: 0, summary: 'Not started yet' },
  };
}

/**
 * Encapsulates user resilience progress across all six pillars with immutable snapshots.
 */
export class ResilienceProgressStore {
  #state: Record<PillarId, PillarProgress>;
  readonly #listeners = new Set<ProgressListener>();

  constructor() {
    this.#state = this.#load();
  }

  getSnapshot(): ResilienceProgressSnapshot {
    const entries = PILLAR_CATALOG.map((p) => this.#state[p.id]);
    const completedCount = entries.filter((item) => item.completed).length;
    const totalScore = entries.reduce((acc, item) => acc + item.score, 0);
    const overallScore = Math.round(totalScore / PILLAR_CATALOG.length);

    const clonedPillars = {} as Record<PillarId, PillarProgress>;
    for (const pillar of PILLAR_CATALOG) {
      clonedPillars[pillar.id] = Object.freeze({ ...this.#state[pillar.id] });
    }

    return Object.freeze({
      overallScore,
      completedCount,
      totalPillars: PILLAR_CATALOG.length,
      pillars: Object.freeze(clonedPillars),
    });
  }

  recordPillarProgress(pillarId: PillarId, score: number, summary: string): void {
    const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
    const prev = this.#state[pillarId];

    this.#state = {
      ...this.#state,
      [pillarId]: {
        completed: true,
        score: Math.max(prev.score, clampedScore),
        summary,
      },
    };

    this.#persist();
    this.#notify();
  }

  resetAll(): void {
    this.#state = createInitialRecord();
    this.#persist();
    this.#notify();
  }

  subscribe(listener: ProgressListener): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  #notify(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.#listeners) {
      listener(snapshot);
    }
  }

  #load(): Record<PillarId, PillarProgress> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialRecord();
      const parsed = JSON.parse(raw) as Partial<Record<PillarId, PillarProgress>>;
      const base = createInitialRecord();
      for (const pillar of PILLAR_CATALOG) {
        const saved = parsed[pillar.id];
        if (saved && typeof saved.score === 'number' && typeof saved.completed === 'boolean') {
          base[pillar.id] = {
            completed: saved.completed,
            score: Math.max(0, Math.min(100, saved.score)),
            summary: String(saved.summary ?? ''),
          };
        }
      }
      return base;
    } catch {
      return createInitialRecord();
    }
  }

  #persist(): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(this.#state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }
}

export const progressStore = new ResilienceProgressStore();
