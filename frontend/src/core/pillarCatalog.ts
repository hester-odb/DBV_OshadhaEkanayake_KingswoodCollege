export type PillarId =
  | 'digital-rules'
  | 'kindness-lab'
  | 'screen-balance'
  | 'scam-forensics'
  | 'password-vault'
  | 'digital-detox';

export interface PillarMeta {
  readonly id: PillarId;
  readonly shortLabel: string;
  readonly title: string;
  readonly subtitle: string;
  readonly competitionTheme: string;
  readonly accentToken: 'emerald' | 'indigo' | 'teal' | 'coral' | 'amber' | 'sage';
  readonly actionLabel: string;
}

export const PILLAR_CATALOG: readonly PillarMeta[] = Object.freeze([
  {
    id: 'digital-rules',
    shortLabel: 'Digital Rules',
    title: 'My Digital Charter',
    subtitle: 'Design personal privacy boundaries and save a shareable safety pledge.',
    competitionTheme: 'Staying Safe Online: My Digital Rules',
    accentToken: 'emerald',
    actionLabel: 'Build Charter',
  },
  {
    id: 'kindness-lab',
    shortLabel: 'Be Kind Online',
    title: 'Upstander & Kindness Lab',
    subtitle: 'Practice turning bystander moments into support and sign the Kindness Wall.',
    competitionTheme: 'Be Kind Online: Stop Cyberbullying',
    accentToken: 'indigo',
    actionLabel: 'Enter Simulator',
  },
  {
    id: 'screen-balance',
    shortLabel: 'Screen Balance',
    title: 'Screen-Time Rhythm Planner',
    subtitle: 'Visualize your 24-hour digital budget and get tailored healthy habit swaps.',
    competitionTheme: 'Balance Your Screen Time: Healthy Habits',
    accentToken: 'teal',
    actionLabel: 'Check Rhythm',
  },
  {
    id: 'scam-forensics',
    shortLabel: 'Spot Scams',
    title: 'Phishing & Fake News Forensics',
    subtitle: 'Inspect suspicious emails, SMS lures, and viral headlines to catch hidden clues.',
    competitionTheme: 'Think Before You Click: Spotting Fake News and Scams',
    accentToken: 'coral',
    actionLabel: 'Inspect Clues',
  },
  {
    id: 'password-vault',
    shortLabel: 'Strong Passwords',
    title: 'Zero-Knowledge Defense Lab',
    subtitle: 'Test password entropy locally, craft memorable passphrases, and audit 2FA.',
    competitionTheme: 'Strong Passwords, Strong Defense: Protecting Your Accounts',
    accentToken: 'amber',
    actionLabel: 'Test Defense',
  },
  {
    id: 'digital-detox',
    shortLabel: 'Digital Detox',
    title: 'Mindful Reset Sanctuary',
    subtitle: 'Follow a guided breathing canvas and complete offline analog challenges.',
    competitionTheme: 'Digital Detox: Taking a Break for Your Mind',
    accentToken: 'sage',
    actionLabel: 'Start Reset',
  },
]);
