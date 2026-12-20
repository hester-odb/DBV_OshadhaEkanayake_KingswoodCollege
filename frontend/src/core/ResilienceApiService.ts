import { ApiClient, ApiError } from './ApiClient';
import { OfflineResilienceEngine } from './OfflineResilienceEngine';

export interface CharterRule {
  readonly id?: string;
  readonly category: string;
  readonly statement: string;
}

export interface DigitalCharter {
  readonly id: string;
  readonly shareCode: string;
  readonly ownerAlias: string;
  readonly rules: readonly CharterRule[];
  readonly createdAt: string;
}

export type PledgeCategory = 'upstander' | 'empathy' | 'respect' | 'inclusion';

export interface KindnessPledge {
  readonly id: string;
  readonly author: string;
  readonly message: string;
  readonly category: PledgeCategory;
  readonly cheers: number;
  readonly createdAt: string;
}

export interface ForensicSegment {
  readonly id: string;
  readonly label: string;
  readonly text: string;
}

export interface PublicForensicCase {
  readonly id: string;
  readonly title: string;
  readonly medium: 'email' | 'sms' | 'news';
  readonly difficulty: 'starter' | 'intermediate' | 'advanced';
  readonly senderOrSource: string;
  readonly subjectOrHeadline: string;
  readonly timestampLabel: string;
  readonly segments: readonly ForensicSegment[];
  readonly clueCount: number;
}

export interface ForensicEvaluation {
  readonly caseId: string;
  readonly accuracyPercent: number;
  readonly truePositives: readonly string[];
  readonly falsePositives: readonly string[];
  readonly missedClues: readonly { segmentId: string; reason: string }[];
  readonly allClues: readonly { segmentId: string; reason: string }[];
  readonly takeaway: string;
}

export interface HabitEvaluation {
  readonly balanceScore: number;
  readonly rhythmTier: 'Balanced Anchor' | 'Moderate Drift' | 'High Overload Risk';
  readonly totalScreenHours: number;
  readonly leisureHours: number;
  readonly offlineRestHours: number;
  readonly recommendations: readonly string[];
}

export interface DetoxChallenge {
  readonly id: string;
  readonly title: string;
  readonly durationMinutes: number;
  readonly category: 'mindfulness' | 'movement' | 'connection' | 'creativity';
  readonly steps: readonly string[];
  readonly benefit: string;
}

export type ConnectionMode = 'connecting' | 'live-api' | 'standalone-local';
type ModeListener = (mode: ConnectionMode) => void;

/**
 * Encapsulates all RESILIA backend API interactions with automatic standalone offline fallback.
 */
export class ResilienceApiService {
  readonly #client: ApiClient;
  readonly #offline: OfflineResilienceEngine;
  #mode: ConnectionMode = 'connecting';
  readonly #modeListeners = new Set<ModeListener>();

  constructor(
    client: ApiClient = new ApiClient(),
    offline: OfflineResilienceEngine = new OfflineResilienceEngine()
  ) {
    this.#client = client;
    this.#offline = offline;
  }

  get mode(): ConnectionMode {
    return this.#mode;
  }

  subscribeMode(listener: ModeListener): () => void {
    this.#modeListeners.add(listener);
    return () => {
      this.#modeListeners.delete(listener);
    };
  }

  async checkHealth(): Promise<{ status: string; mode: ConnectionMode }> {
    try {
      const res = await this.#client.get<{ status: string }>('/health');
      this.#setMode('live-api');
      return { status: res.status, mode: 'live-api' };
    } catch {
      this.#setMode('standalone-local');
      return { status: 'local', mode: 'standalone-local' };
    }
  }

  async getForensicCases(): Promise<PublicForensicCase[]> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.get<{ cases: PublicForensicCase[] }>('/scenarios/forensics');
        return res.cases;
      },
      () => this.#offline.getForensicCases()
    );
  }

  async verifyForensicCase(
    caseId: string,
    selectedSegmentIds: string[]
  ): Promise<ForensicEvaluation> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.post<{ result: ForensicEvaluation }>(
          `/scenarios/forensics/${encodeURIComponent(caseId)}/verify`,
          { selectedSegmentIds }
        );
        return res.result;
      },
      () => this.#offline.verifyForensicCase(caseId, selectedSegmentIds)
    );
  }

  async listPledges(): Promise<KindnessPledge[]> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.get<{ pledges: KindnessPledge[] }>('/pledges');
        return res.pledges;
      },
      () => this.#offline.listPledges()
    );
  }

  async createPledge(input: {
    author: string;
    message: string;
    category: PledgeCategory;
  }): Promise<KindnessPledge> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.post<{ pledge: KindnessPledge }>('/pledges', input);
        return res.pledge;
      },
      () => this.#offline.createPledge(input)
    );
  }

  async cheerPledge(id: string): Promise<KindnessPledge> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.patch<{ pledge: KindnessPledge }>(
          `/pledges/${encodeURIComponent(id)}/cheer`
        );
        return res.pledge;
      },
      () => this.#offline.cheerPledge(id)
    );
  }

  async createCharter(input: {
    ownerAlias: string;
    rules: Array<{ category: string; statement: string }>;
  }): Promise<DigitalCharter> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.post<{ charter: DigitalCharter }>('/charters', input);
        return res.charter;
      },
      () => this.#offline.createCharter(input)
    );
  }

  async getCharterByCode(shareCode: string): Promise<DigitalCharter> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.get<{ charter: DigitalCharter }>(
          `/charters/${encodeURIComponent(shareCode.trim())}`
        );
        return res.charter;
      },
      () => this.#offline.getCharterByCode(shareCode)
    );
  }

  async evaluateHabits(input: {
    studyWorkHours: number;
    socialHours: number;
    entertainmentHours: number;
    lateNightMinutes: number;
    breaksPerHour: number;
  }): Promise<HabitEvaluation> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.post<{ evaluation: HabitEvaluation }>(
          '/habits/evaluate',
          input
        );
        return res.evaluation;
      },
      () => this.#offline.evaluateHabits(input)
    );
  }

  async getDetoxChallenges(): Promise<DetoxChallenge[]> {
    return this.#withFallback(
      async () => {
        const res = await this.#client.get<{ challenges: DetoxChallenge[] }>('/detox/challenges');
        return res.challenges;
      },
      () => this.#offline.getDetoxChallenges()
    );
  }

  async #withFallback<T>(remoteCall: () => Promise<T>, offlineCall: () => T): Promise<T> {
    try {
      const result = await remoteCall();
      this.#setMode('live-api');
      return result;
    } catch (error) {
      if (error instanceof ApiError && error.code !== 'NETWORK_ERROR' && error.code !== 'TIMEOUT') {
        throw error;
      }
      this.#setMode('standalone-local');
      return offlineCall();
    }
  }

  #setMode(next: ConnectionMode): void {
    if (this.#mode === next) return;
    this.#mode = next;
    for (const listener of this.#modeListeners) {
      listener(next);
    }
  }
}

export const resilienceApi = new ResilienceApiService();
