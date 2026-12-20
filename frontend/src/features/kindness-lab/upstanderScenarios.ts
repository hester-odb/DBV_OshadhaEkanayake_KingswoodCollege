export interface ScenarioChoice {
  readonly id: string;
  readonly label: string;
  readonly impactType: 'upstander' | 'passive' | 'escalating';
  readonly outcome: string;
  readonly points: number;
}

export interface UpstanderScenario {
  readonly id: string;
  readonly title: string;
  readonly setting: string;
  readonly prompt: string;
  readonly choices: readonly ScenarioChoice[];
}

export const UPSTANDER_SCENARIOS: readonly UpstanderScenario[] = Object.freeze([
  {
    id: 'group-chat-pileon',
    title: 'The Group Chat Pile-On',
    setting: 'Class Study Chat • 14 members online',
    prompt:
      'Someone posts an edited photo mocking a classmate’s presentation. Three people reply with laughing emojis.',
    choices: [
      {
        id: 'laugh-along',
        label: 'Drop a laughing emoji so you don’t look awkward.',
        impactType: 'escalating',
        outcome:
          'Even passive reactions signal approval and amplify humiliation for the target.',
        points: 20,
      },
      {
        id: 'mute-ignore',
        label: 'Stay silent and mute the thread.',
        impactType: 'passive',
        outcome:
          'Silence avoids making it worse, but the target still feels alone while the jokes continue.',
        points: 55,
      },
      {
        id: 'upstander-redirect',
        label:
          'Say "Not cool—let’s take that down" in chat and message the classmate privately to check in.',
        impactType: 'upstander',
        outcome:
          'Publicly setting a boundary plus private empathy cuts harassment short and helps the target recover.',
        points: 100,
      },
    ],
  },
  {
    id: 'gaming-lobby',
    title: 'Voice Lobby Exclusion',
    setting: 'Multiplayer Co-Op Lobby',
    prompt:
      'A newer player misses a shot and two teammates start yelling insults and threatening to kick them.',
    choices: [
      {
        id: 'join-blame',
        label: 'Tell them to quit if they can’t keep up.',
        impactType: 'escalating',
        outcome: 'Gatekeeping drives newcomers away and normalizes toxic gaming spaces.',
        points: 20,
      },
      {
        id: 'calm-mentor',
        label:
          'Defuse it: "We all missed shots starting out—let’s run that play again together."',
        impactType: 'upstander',
        outcome:
          'Calm leadership shifts the group norm toward teamwork and psychological safety.',
        points: 100,
      },
      {
        id: 'leave-silently',
        label: 'Leave the lobby without saying anything.',
        impactType: 'passive',
        outcome:
          'Protecting your own peace helps you, though reporting toxic behavior also protects future players.',
        points: 60,
      },
    ],
  },
  {
    id: 'rumor-dm',
    title: 'The Screenshot Rumor',
    setting: 'Direct Message Forward',
    prompt:
      'A friend sends you a private DM screenshot of someone venting, saying "Look at this—share it around!"',
    choices: [
      {
        id: 'refuse-break-chain',
        label:
          'Refuse to forward it: "That looks private—I wouldn’t want someone sharing mine either."',
        impactType: 'upstander',
        outcome:
          'Stopping a rumor at one node prevents exponential spread and builds real trust.',
        points: 100,
      },
      {
        id: 'read-only',
        label: 'Read it and reply "Whoa" without forwarding.',
        impactType: 'passive',
        outcome:
          'You didn’t spread it further, but validating gossip still rewards privacy violations.',
        points: 55,
      },
    ],
  },
]);
