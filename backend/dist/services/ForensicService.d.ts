import { ForensicCaseRecord, ForensicEvaluationResult, PublicForensicCaseDTO } from '../domain/ForensicCase.js';
import { JsonCollectionStore } from '../repositories/JsonCollectionStore.js';
/**
 * Encapsulates scam & fake-news forensic retrieval and verification.
 */
export declare class ForensicService {
    #private;
    constructor(store: JsonCollectionStore<ForensicCaseRecord>);
    listCases(): Promise<PublicForensicCaseDTO[]>;
    verifyCase(caseId: string, selectedSegmentIds: unknown): Promise<ForensicEvaluationResult>;
}
