import { ApiClient } from './ApiClient';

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

/**
 * Encapsulates all RESILIA backend API interactions behind strongly-typed methods.
 */
export class ResilienceApiService {
  readonly #client: ApiClient;

  constructor(client: ApiClient = new ApiClient()) {
    this.#client = client;
  }

  async checkHealth(): Promise<{ status: string; uptimeSeconds: number }> {
    return this.#client.get('/health');
  }

  async getForensicCases(): Promise<PublicForensicCase[]> {
    const res = await this.#client.get<{ cases: PublicForensicCase[] }>('/scenarios/forensics');
    return res.cases;
  }

  async verifyForensicCase(
    caseId: string,
    selectedSegmentIds: string[]
  ): Promise<ForensicEvaluation> {
    const res = await this.#client.post<{ result: ForensicEvaluation }>(
      `/scenarios/forensics/${encodeURIComponent(caseId)}/verify`,
      { selectedSegmentIds }
    );
    return res.result;
  }

  async listPledges(): Promise<KindnessPledge[]> {
    const res = await this.#client.get<{ pledges: KindnessPledge[] }>('/pledges');
    return res.pledges;
  }

  async createPledge(input: {
    author: string;
    message: string;
    category: PledgeCategory;
  }): Promise<KindnessPledge> {
    const res = await this.#client.post<{ pledge: KindnessPledge }>('/pledges', input);
    return res.pledge;
  }

  async cheerPledge(id: string): Promise<KindnessPledge> {
    const res = await this.#client.patch<{ pledge: KindnessPledge }>(
      `/pledges/${encodeURIComponent(id)}/cheer`
    );
    return res.pledge;
  }

  async createCharter(input: {
    ownerAlias: string;
    rules: Array<{ category: string; statement: string }>;
  }): Promise<DigitalCharter> {
    const res = await this.#client.post<{ charter: DigitalCharter }>('/charters', input);
    return res.charter;
  }

  async getCharterByCode(shareCode: string): Promise<DigitalCharter> {
    const res = await this.#client.get<{ charter: DigitalCharter }>(
      `/charters/${encodeURIComponent(shareCode.trim())}`
    );
    return res.charter;
  }

  async evaluateHabits(input: {
    studyWorkHours: number;
    socialHours: number;
    entertainmentHours: number;
    lateNightMinutes: number;
    breaksPerHour: number;
  }): Promise<HabitEvaluation> {
    const res = await this.#client.post<{ evaluation: HabitEvaluation }>('/habits/evaluate', input);
    return res.evaluation;
  }

  async getDetoxChallenges(): Promise<DetoxChallenge[]> {
    const res = await this.#client.get<{ challenges: DetoxChallenge[] }>('/detox/challenges');
    return res.challenges;
  }
}

export const resilienceApi = new ResilienceApiService();
