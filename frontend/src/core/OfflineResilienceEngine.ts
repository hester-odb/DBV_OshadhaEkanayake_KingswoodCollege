import type {
  DetoxChallenge,
  DigitalCharter,
  ForensicEvaluation,
  HabitEvaluation,
  KindnessPledge,
  PledgeCategory,
  PublicForensicCase,
} from './ResilienceApiService';

interface InternalForensicCase extends PublicForensicCase {
  readonly clues: readonly { segmentId: string; reason: string }[];
  readonly takeaway: string;
}

const CHARTERS_KEY = 'resilia.offline.charters.v1';
const PLEDGES_KEY = 'resilia.offline.pledges.v1';
const VALID_PLEDGE_CATEGORIES = new Set<PledgeCategory>([
  'upstander',
  'empathy',
  'respect',
  'inclusion',
]);
const BLOCKED_TERMS = ['hate', 'kill', 'stupid', 'loser', 'harass'];

const SEED_PLEDGES: KindnessPledge[] = [
  {
    id: 'pledge-1',
    author: 'Maya Lin',
    message:
      'When I see someone piled on in a group chat, I reach out privately and change the tone publicly.',
    category: 'upstander',
    cheers: 18,
    createdAt: '2026-12-10T09:30:00.000Z',
  },
  {
    id: 'pledge-2',
    author: 'Arjun Mehta',
    message:
      'Before replying in anger, I pause for 60 seconds and ask: would I say this face-to-face?',
    category: 'empathy',
    cheers: 14,
    createdAt: '2026-12-11T14:15:00.000Z',
  },
  {
    id: 'pledge-3',
    author: 'Sofia Reyes',
    message:
      'I never forward screenshots meant to embarrass a classmate—privacy is basic respect.',
    category: 'respect',
    cheers: 23,
    createdAt: '2026-12-12T18:45:00.000Z',
  },
];

const SEED_CHARTERS: DigitalCharter[] = [
  {
    id: 'charter-demo-1',
    shareCode: 'RES-DEMO01',
    ownerAlias: 'Resilia Starter Blueprint',
    rules: [
      {
        id: 'rule-1',
        category: 'privacy',
        statement: 'Keep social profiles private and never post real-time school or home locations.',
      },
      {
        id: 'rule-2',
        category: 'boundaries',
        statement: 'Ask permission before sharing any photo or video that includes friends.',
      },
      {
        id: 'rule-3',
        category: 'devices',
        statement: 'Charge phones outside the bedroom after 10:00 PM for deeper sleep.',
      },
    ],
    createdAt: '2026-12-01T08:00:00.000Z',
  },
];

const FORENSIC_CASES: readonly InternalForensicCase[] = [
  {
    id: 'case-bank-alert',
    title: 'Urgent Account Suspension Notice',
    medium: 'email',
    difficulty: 'starter',
    senderOrSource: 'security@paypa1-verify-support.com',
    subjectOrHeadline: 'ACTION REQUIRED: Your account will be locked in 2 hours',
    timestampLabel: 'Today, 08:14 AM',
    clueCount: 3,
    segments: [
      {
        id: 'seg-sender',
        label: 'Sender Address',
        text: 'From: PayPal Security <security@paypa1-verify-support.com>',
      },
      { id: 'seg-greeting', label: 'Greeting', text: 'Dear Valued Customer,' },
      {
        id: 'seg-body-1',
        label: 'Alert Body',
        text: 'Unusual login activity was detected on your wallet. Failure to confirm your identity within 2 hours will result in permanent suspension.',
      },
      {
        id: 'seg-cta',
        label: 'Verification Link',
        text: 'Verify now at: http://paypa1-verify-support.com/restore-access',
      },
      {
        id: 'seg-footer',
        label: 'Reference Footer',
        text: 'Case ID #88412 — Automated Security Notice',
      },
    ],
    clues: [
      {
        segmentId: 'seg-sender',
        reason: 'Look-alike domain ("paypa1" uses the digit 1 instead of L, and is not paypal.com).',
      },
      {
        segmentId: 'seg-body-1',
        reason: 'Artificial 2-hour panic deadline designed to rush you past rational verification.',
      },
      {
        segmentId: 'seg-cta',
        reason:
          'Unencrypted HTTP link pointing to an external look-alike domain instead of the official app.',
      },
    ],
    takeaway:
      'Always inspect the exact root domain and navigate directly via your saved bookmark or official app rather than email links.',
  },
  {
    id: 'case-parcel-sms',
    title: 'Unclaimed Delivery Fee SMS',
    medium: 'sms',
    difficulty: 'starter',
    senderOrSource: '+44 7700 900412',
    subjectOrHeadline: 'Parcel Delivery Hold Notification',
    timestampLabel: 'Yesterday, 06:42 PM',
    clueCount: 2,
    segments: [
      { id: 'seg-num', label: 'Sender Number', text: 'Unknown mobile number: +44 7700 900412' },
      {
        id: 'seg-msg',
        label: 'Message Text',
        text: 'Your package could not be delivered due to an unpaid $1.99 customs fee.',
      },
      {
        id: 'seg-link',
        label: 'Shortened Link',
        text: 'Pay immediately to avoid return: bit.ly/post-fee-39x',
      },
      { id: 'seg-note', label: 'Carrier Note', text: 'Reply STOP to opt out.' },
    ],
    clues: [
      {
        segmentId: 'seg-num',
        reason: 'Legitimate postal carriers rarely demand fees from random personal mobile numbers.',
      },
      {
        segmentId: 'seg-link',
        reason: 'Obfuscated URL shortener hides the real destination where card details are harvested.',
      },
    ],
    takeaway:
      'Smishing (SMS phishing) uses tiny urgent fees ($1–$3) and URL shorteners to steal full payment card credentials.',
  },
  {
    id: 'case-viral-news',
    title: 'Viral Social Media Health Claim',
    medium: 'news',
    difficulty: 'intermediate',
    senderOrSource: 'DailyTruthPulse.info',
    subjectOrHeadline:
      'SHOCKING: Scientists Admit Blue Light Glasses Erase 99% of Fatigue Overnight!',
    timestampLabel: 'Shared 42K times',
    clueCount: 3,
    segments: [
      {
        id: 'seg-domain',
        label: 'Publisher Domain',
        text: 'Published on DailyTruthPulse.info (no editorial board or About page listed)',
      },
      {
        id: 'seg-headline',
        label: 'Headline Framing',
        text: 'SHOCKING: Scientists Admit Blue Light Glasses Erase 99% of Fatigue Overnight!',
      },
      {
        id: 'seg-quote',
        label: 'Source Citation',
        text: 'According to "top researchers in Europe," a single pair replaces sleep hygiene completely.',
      },
      {
        id: 'seg-date',
        label: 'Publication Timestamp',
        text: 'Updated December 2026 • 3 min read',
      },
      {
        id: 'seg-upsell',
        label: 'Sponsored Offer',
        text: 'Click below to buy our exclusive partner frames before they are banned!',
      },
    ],
    clues: [
      {
        segmentId: 'seg-headline',
        reason:
          'Sensationalist ALL-CAPS trigger words ("SHOCKING") and impossible absolute claims ("99% overnight").',
      },
      {
        segmentId: 'seg-quote',
        reason:
          'Vague attribution ("top researchers in Europe") with zero named institutions or peer-reviewed studies.',
      },
      {
        segmentId: 'seg-upsell',
        reason: 'Fear-of-missing-out ("before they are banned") tied directly to a product sales funnel.',
      },
    ],
    takeaway:
      'Use lateral reading: check who runs the site, verify whether named peer-reviewed studies exist, and watch for miracle-cure sales pitches.',
  },
  {
    id: 'case-scholarship-dm',
    title: 'Instant Scholarship Grant Offer',
    medium: 'email',
    difficulty: 'advanced',
    senderOrSource: 'awards@edu-grant-foundation.org',
    subjectOrHeadline: 'Congratulations! You were pre-selected for a $2,500 Student Tech Grant',
    timestampLabel: 'Today, 11:05 AM',
    clueCount: 3,
    segments: [
      {
        id: 'seg-org',
        label: 'Sender Header',
        text: 'awards@edu-grant-foundation.org (registered 4 days ago)',
      },
      {
        id: 'seg-hook',
        label: 'Award Notice',
        text: 'Even though you did not apply, our committee selected your profile for a $2,500 tech stipend.',
      },
      {
        id: 'seg-fee',
        label: 'Claim Requirement',
        text: 'To release funds, upload your government ID and pay a refundable $25 processing deposit via gift card.',
      },
      {
        id: 'seg-support',
        label: 'Contact Line',
        text: 'Questions? Reply directly to this thread.',
      },
    ],
    clues: [
      {
        segmentId: 'seg-org',
        reason: 'Newly registered look-alike .org domain not tied to any accredited university or agency.',
      },
      {
        segmentId: 'seg-hook',
        reason: 'Unsolicited prize or grant that you never entered or applied for.',
      },
      {
        segmentId: 'seg-fee',
        reason:
          'Demanding upfront payment via gift cards and sensitive ID documents is a hallmark advance-fee scam.',
      },
    ],
    takeaway:
      'Real grants and scholarships never charge an upfront gift-card fee or award money without an application.',
  },
];

const DETOX_CHALLENGES: readonly DetoxChallenge[] = [
  {
    id: 'detox-golden-hour',
    title: 'First-Hour Sunrise Shield',
    durationMinutes: 60,
    category: 'mindfulness',
    steps: [
      'Keep your phone in another room or on Airplane Mode for the first 45–60 minutes after waking.',
      'Drink water, stretch, and look at natural daylight before checking any notifications.',
      'Write down one priority before opening social feeds or messages.',
    ],
    benefit:
      'Reduces morning cortisol spikes and stops reactive scrolling from hijacking your attention.',
  },
  {
    id: 'detox-walk-unplugged',
    title: '20-Minute Unplugged Walk',
    durationMinutes: 20,
    category: 'movement',
    steps: [
      'Step outside without headphones, podcasts, or checking step counters.',
      'Notice 5 colors, 4 textures, and 3 natural sounds along your route.',
      'Return with one fresh observation or idea written on paper.',
    ],
    benefit: 'Restores default-mode brain recovery and eases eye strain from near-field screens.',
  },
  {
    id: 'detox-table-stack',
    title: 'Screen-Free Meal Table',
    durationMinutes: 30,
    category: 'connection',
    steps: [
      'Place every device face-down in a basket or another room during lunch or dinner.',
      'Focus fully on taste, pace, and real-world conversation.',
      'Wait 10 minutes after finishing before picking devices back up.',
    ],
    benefit: 'Deepens presence with friends and family while improving mindful eating.',
  },
  {
    id: 'detox-analog-sketch',
    title: '15-Minute Paper Sketch or Journal',
    durationMinutes: 15,
    category: 'creativity',
    steps: [
      'Grab a blank sheet of paper and pen—no tabs, no notifications.',
      'Doodle, mind-map a project, or write three things you appreciated today.',
      'Keep the page visible on your desk as an analog anchor.',
    ],
    benefit: 'Engages tactile creativity without algorithmic comparison or feed pressure.',
  },
  {
    id: 'detox-gray-evening',
    title: 'Sunset Grayscale & Dock',
    durationMinutes: 45,
    category: 'mindfulness',
    steps: [
      'Turn on grayscale display mode 45 minutes before bed to reduce dopamine color hooks.',
      'Plug your phone in across the room instead of beside your pillow.',
      'Read a physical book or listen to calm audio until sleepy.',
    ],
    benefit: 'Protects melatonin onset and cuts late-night doomscrolling dramatically.',
  },
  {
    id: 'detox-20-20-20',
    title: 'Micro Eye & Posture Reset',
    durationMinutes: 5,
    category: 'movement',
    steps: [
      'Every 20 minutes of study, look 20 feet away for 20 seconds.',
      'Roll your shoulders back 5 times and take 4 slow belly breaths.',
      'Drink a glass of water before resuming work.',
    ],
    benefit: 'Prevents digital eye fatigue, neck tension, and cognitive tunnel vision.',
  },
];

/**
 * Encapsulated standalone fallback engine when RESILIA is opened directly via file://
 * or when the local backend server is not running.
 */
export class OfflineResilienceEngine {
  getForensicCases(): PublicForensicCase[] {
    return FORENSIC_CASES.map(({ clues: _clues, takeaway: _takeaway, ...publicFields }) =>
      Object.freeze({ ...publicFields })
    );
  }

  verifyForensicCase(caseId: string, selectedSegmentIds: string[]): ForensicEvaluation {
    const target = FORENSIC_CASES.find((c) => c.id === caseId);
    if (!target) {
      throw new Error(`Forensic case "${caseId}" not found.`);
    }

    const validIds = new Set(target.segments.map((s) => s.id));
    const uniqueSelected = Array.from(new Set(selectedSegmentIds)).filter((id) => validIds.has(id));
    const clueMap = new Map(target.clues.map((c) => [c.segmentId, c]));

    const truePositives = uniqueSelected.filter((id) => clueMap.has(id));
    const falsePositives = uniqueSelected.filter((id) => !clueMap.has(id));
    const missedClues = target.clues.filter((c) => !uniqueSelected.includes(c.segmentId));
    const totalClues = target.clues.length;
    const rawScore =
      totalClues === 0
        ? 100
        : Math.max(
            0,
            Math.round(((truePositives.length - falsePositives.length * 0.5) / totalClues) * 100)
          );

    return {
      caseId: target.id,
      accuracyPercent: Math.min(100, rawScore),
      truePositives,
      falsePositives,
      missedClues,
      allClues: target.clues,
      takeaway: target.takeaway,
    };
  }

  listPledges(): KindnessPledge[] {
    return this.#readStorage<KindnessPledge[]>(PLEDGES_KEY, SEED_PLEDGES).sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  }

  createPledge(input: {
    author: string;
    message: string;
    category: PledgeCategory;
  }): KindnessPledge {
    const author = input.author.trim() || 'Anonymous Ally';
    if (author.length < 2 || author.length > 32) {
      throw new Error('Author name must be between 2 and 32 characters.');
    }

    const message = input.message.trim();
    if (message.length < 8 || message.length > 220) {
      throw new Error('Pledge message must be between 8 and 220 characters.');
    }

    const lowered = message.toLowerCase();
    if (BLOCKED_TERMS.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(lowered))) {
      throw new Error('Please keep pledges constructive, respectful, and supportive.');
    }

    if (!VALID_PLEDGE_CATEGORIES.has(input.category)) {
      throw new Error('Invalid pledge category.');
    }

    const created: KindnessPledge = {
      id: `pledge-${Date.now()}`,
      author,
      message,
      category: input.category,
      cheers: 1,
      createdAt: new Date().toISOString(),
    };

    const current = this.#readStorage<KindnessPledge[]>(PLEDGES_KEY, SEED_PLEDGES);
    this.#writeStorage(PLEDGES_KEY, [created, ...current].slice(0, 80));
    return created;
  }

  cheerPledge(id: string): KindnessPledge {
    const current = this.#readStorage<KindnessPledge[]>(PLEDGES_KEY, SEED_PLEDGES);
    let updated: KindnessPledge | null = null;
    const next = current.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, cheers: item.cheers + 1 };
      return updated;
    });

    if (!updated) {
      throw new Error(`Kindness pledge "${id}" not found.`);
    }

    this.#writeStorage(PLEDGES_KEY, next);
    return updated;
  }

  createCharter(input: {
    ownerAlias: string;
    rules: Array<{ category: string; statement: string }>;
  }): DigitalCharter {
    const ownerAlias = input.ownerAlias.trim();
    if (ownerAlias.length < 2 || ownerAlias.length > 40) {
      throw new Error('Owner alias must be between 2 and 40 characters.');
    }
    if (!input.rules.length || input.rules.length > 12) {
      throw new Error('A Digital Charter must include between 1 and 12 rules.');
    }

    const randomHex = Math.floor(0x100000 + Math.random() * 0xefffff)
      .toString(16)
      .toUpperCase();

    const charter: DigitalCharter = {
      id: `charter-${Date.now()}`,
      shareCode: `RES-${randomHex}`,
      ownerAlias,
      rules: input.rules.map((r, index) => ({
        id: `rule-${index + 1}`,
        category: r.category.trim().toLowerCase(),
        statement: r.statement.trim(),
      })),
      createdAt: new Date().toISOString(),
    };

    const current = this.#readStorage<DigitalCharter[]>(CHARTERS_KEY, SEED_CHARTERS);
    this.#writeStorage(CHARTERS_KEY, [charter, ...current].slice(0, 100));
    return charter;
  }

  getCharterByCode(shareCode: string): DigitalCharter {
    const normalized = shareCode.trim().toUpperCase();
    const current = this.#readStorage<DigitalCharter[]>(CHARTERS_KEY, SEED_CHARTERS);
    const match = current.find((c) => c.shareCode.toUpperCase() === normalized);
    if (!match) {
      throw new Error(`No Digital Charter found for code "${normalized}".`);
    }
    return match;
  }

  evaluateHabits(input: {
    studyWorkHours: number;
    socialHours: number;
    entertainmentHours: number;
    lateNightMinutes: number;
    breaksPerHour: number;
  }): HabitEvaluation {
    const totalScreenHours = Number(
      (input.studyWorkHours + input.socialHours + input.entertainmentHours).toFixed(1)
    );
    const leisureHours = Number((input.socialHours + input.entertainmentHours).toFixed(1));
    const offlineRestHours = Number(Math.max(0, 24 - totalScreenHours).toFixed(1));

    let score = 100;
    if (leisureHours > 2.5) score -= Math.round((leisureHours - 2.5) * 11);
    if (totalScreenHours > 7) score -= Math.round((totalScreenHours - 7) * 5);
    if (input.lateNightMinutes > 20) score -= Math.round((input.lateNightMinutes - 20) * 0.35);
    if (input.breaksPerHour < 2) score -= (2 - input.breaksPerHour) * 7;

    const balanceScore = Math.max(15, Math.min(100, score));
    const rhythmTier =
      balanceScore >= 75
        ? 'Balanced Anchor'
        : balanceScore >= 50
          ? 'Moderate Drift'
          : 'High Overload Risk';

    const recommendations: string[] = [];
    if (input.lateNightMinutes > 30) {
      recommendations.push(
        `Cut late-night scrolling (${input.lateNightMinutes} min) by setting a 30-minute Wind-Down Dock outside your bed.`
      );
    }
    if (leisureHours > 3) {
      recommendations.push(
        `Reclaim 45 minutes from passive feeds (${leisureHours}h leisure) for an outdoor walk, sport, or hobby.`
      );
    }
    if (input.breaksPerHour < 2) {
      recommendations.push(
        'Adopt the 20-20-20 eye rule and stand up at least twice every hour during focused study.'
      );
    }
    if (totalScreenHours > 8) {
      recommendations.push(
        'Batch messaging checks to 3 scheduled windows instead of reacting to every notification ping.'
      );
    }
    if (recommendations.length === 0) {
      recommendations.push(
        'Your screen rhythm is well balanced—keep protecting your offline rest and break cadence.'
      );
    }

    return {
      balanceScore,
      rhythmTier,
      totalScreenHours,
      leisureHours,
      offlineRestHours,
      recommendations,
    };
  }

  getDetoxChallenges(): DetoxChallenge[] {
    return DETOX_CHALLENGES.map((c) => Object.freeze({ ...c }));
  }

  #readStorage<T>(key: string, fallback: T): T {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw) as T;
    } catch {
      return structuredClone(fallback);
    }
  }

  #writeStorage<T>(key: string, value: T): void {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore storage quota errors
    }
  }
}
