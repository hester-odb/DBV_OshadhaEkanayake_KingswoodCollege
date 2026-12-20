import { DetoxChallengeDTO } from '../domain/DetoxChallenge.js';
import { DigitalCharterDTO } from '../domain/DigitalCharter.js';
import { ForensicCaseRecord } from '../domain/ForensicCase.js';
import { KindnessPledgeDTO } from '../domain/KindnessPledge.js';
export declare function createSeedPledges(): KindnessPledgeDTO[];
export declare function createSeedCharters(): DigitalCharterDTO[];
export declare function createSeedForensicCases(): ForensicCaseRecord[];
export declare function createSeedDetoxChallenges(): DetoxChallengeDTO[];
