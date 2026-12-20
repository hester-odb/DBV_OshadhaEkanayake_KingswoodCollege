import { KindnessPledgeDTO } from '../domain/KindnessPledge.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';
/**
 * Encapsulates community Kindness Wall pledge operations.
 */
export declare class PledgeService {
    #private;
    constructor(store: JsonCollectionStore<KindnessPledgeDTO>);
    listPledges(): Promise<KindnessPledgeDTO[]>;
    createPledge(input: {
        author: string;
        message: string;
        category: string;
    }): Promise<KindnessPledgeDTO>;
    cheerPledge(id: string): Promise<KindnessPledgeDTO>;
}
