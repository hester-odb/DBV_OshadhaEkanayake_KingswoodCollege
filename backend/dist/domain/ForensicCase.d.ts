export type ForensicMedium = 'email' | 'sms' | 'news';
export interface ForensicSegmentDTO {
    readonly id: string;
    readonly label: string;
    readonly text: string;
}
export interface ForensicClueDTO {
    readonly segmentId: string;
    readonly reason: string;
}
export interface ForensicCaseRecord {
    readonly id: string;
    readonly title: string;
    readonly medium: ForensicMedium;
    readonly difficulty: 'starter' | 'intermediate' | 'advanced';
    readonly senderOrSource: string;
    readonly subjectOrHeadline: string;
    readonly timestampLabel: string;
    readonly segments: readonly ForensicSegmentDTO[];
    readonly clues: readonly ForensicClueDTO[];
    readonly takeaway: string;
}
export interface PublicForensicCaseDTO {
    readonly id: string;
    readonly title: string;
    readonly medium: ForensicMedium;
    readonly difficulty: 'starter' | 'intermediate' | 'advanced';
    readonly senderOrSource: string;
    readonly subjectOrHeadline: string;
    readonly timestampLabel: string;
    readonly segments: readonly ForensicSegmentDTO[];
    readonly clueCount: number;
}
export interface ForensicEvaluationResult {
    readonly caseId: string;
    readonly accuracyPercent: number;
    readonly truePositives: readonly string[];
    readonly falsePositives: readonly string[];
    readonly missedClues: readonly ForensicClueDTO[];
    readonly allClues: readonly ForensicClueDTO[];
    readonly takeaway: string;
}
/**
 * Encapsulates a "Think Before You Click" forensic case.
 * Answer keys remain private inside the entity and are never leaked in public DTOs.
 */
export declare class ForensicCase {
    #private;
    private constructor();
    static rehydrate(record: ForensicCaseRecord): ForensicCase;
    get id(): string;
    toPublicDTO(): PublicForensicCaseDTO;
    evaluateSelection(selectedSegmentIds: readonly string[]): ForensicEvaluationResult;
}
