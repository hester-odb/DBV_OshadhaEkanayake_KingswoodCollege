export type BreathingPatternId = 'box' | 'calm478';

export interface BreathingPhase {
  readonly label: 'Inhale' | 'Hold' | 'Exhale' | 'Rest';
  readonly seconds: number;
  readonly scale: number;
}

export interface BreathingSnapshot {
  readonly active: boolean;
  readonly patternId: BreathingPatternId;
  readonly phase: BreathingPhase;
  readonly secondsLeft: number;
  readonly cyclesCompleted: number;
}

type BreathingListener = (snapshot: BreathingSnapshot) => void;

const PATTERNS: Record<BreathingPatternId, readonly BreathingPhase[]> = {
  box: [
    { label: 'Inhale', seconds: 4, scale: 1.28 },
    { label: 'Hold', seconds: 4, scale: 1.28 },
    { label: 'Exhale', seconds: 4, scale: 0.84 },
    { label: 'Rest', seconds: 4, scale: 0.84 },
  ],
  calm478: [
    { label: 'Inhale', seconds: 4, scale: 1.3 },
    { label: 'Hold', seconds: 7, scale: 1.3 },
    { label: 'Exhale', seconds: 8, scale: 0.82 },
  ],
};

/**
 * Encapsulates breathing timer state-machine transitions and interval cleanup.
 */
export class BreathingSessionController {
  #active = false;
  #patternId: BreathingPatternId = 'box';
  #phaseIndex = 0;
  #secondsLeft = PATTERNS.box[0].seconds;
  #cyclesCompleted = 0;
  #timerId: number | null = null;
  readonly #listeners = new Set<BreathingListener>();

  getSnapshot(): BreathingSnapshot {
    const phase = PATTERNS[this.#patternId][this.#phaseIndex];
    return Object.freeze({
      active: this.#active,
      patternId: this.#patternId,
      phase,
      secondsLeft: this.#secondsLeft,
      cyclesCompleted: this.#cyclesCompleted,
    });
  }

  setPattern(patternId: BreathingPatternId): void {
    this.stop();
    this.#patternId = patternId;
    this.#phaseIndex = 0;
    this.#secondsLeft = PATTERNS[patternId][0].seconds;
    this.#notify();
  }

  start(): void {
    if (this.#active) return;
    this.#active = true;
    this.#timerId = window.setInterval(() => this.#tick(), 1000);
    this.#notify();
  }

  stop(): void {
    if (this.#timerId !== null) {
      window.clearInterval(this.#timerId);
      this.#timerId = null;
    }
    this.#active = false;
    this.#phaseIndex = 0;
    this.#secondsLeft = PATTERNS[this.#patternId][0].seconds;
    this.#notify();
  }

  subscribe(listener: BreathingListener): () => void {
    this.#listeners.add(listener);
    return () => {
      this.#listeners.delete(listener);
    };
  }

  dispose(): void {
    this.stop();
    this.#listeners.clear();
  }

  #tick(): void {
    if (this.#secondsLeft > 1) {
      this.#secondsLeft -= 1;
      this.#notify();
      return;
    }

    const phases = PATTERNS[this.#patternId];
    const nextIndex = (this.#phaseIndex + 1) % phases.length;
    if (nextIndex === 0) {
      this.#cyclesCompleted += 1;
    }
    this.#phaseIndex = nextIndex;
    this.#secondsLeft = phases[nextIndex].seconds;
    this.#notify();
  }

  #notify(): void {
    const snapshot = this.getSnapshot();
    for (const listener of this.#listeners) {
      listener(snapshot);
    }
  }
}
