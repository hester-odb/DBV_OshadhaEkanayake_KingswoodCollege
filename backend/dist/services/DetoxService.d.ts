import { DetoxChallengeDTO } from '../domain/DetoxChallenge.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';
/**
 * Encapsulates Digital Detox offline challenge retrieval.
 */
export declare class DetoxService {
    #private;
    constructor(store: JsonCollectionStore<DetoxChallengeDTO>);
    listChallenges(): Promise<DetoxChallengeDTO[]>;
}
