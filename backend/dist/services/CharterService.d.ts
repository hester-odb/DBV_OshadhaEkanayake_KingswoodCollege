import { DigitalCharterDTO } from '../domain/DigitalCharter.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';
/**
 * Encapsulates Digital Rules Charter creation and retrieval.
 */
export declare class CharterService {
    #private;
    constructor(store: JsonCollectionStore<DigitalCharterDTO>);
    createCharter(input: {
        ownerAlias: string;
        rules: Array<{
            category: string;
            statement: string;
        }>;
    }): Promise<DigitalCharterDTO>;
    getByShareCode(shareCode: string): Promise<DigitalCharterDTO>;
}
