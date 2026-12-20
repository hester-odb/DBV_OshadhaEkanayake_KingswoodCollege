export interface DetoxChallengeDTO {
    readonly id: string;
    readonly title: string;
    readonly durationMinutes: number;
    readonly category: 'mindfulness' | 'movement' | 'connection' | 'creativity';
    readonly steps: readonly string[];
    readonly benefit: string;
}
/**
 * Encapsulates an offline "Digital Detox" challenge.
 */
export declare class DetoxChallenge {
    #private;
    private constructor();
    static rehydrate(dto: DetoxChallengeDTO): DetoxChallenge;
    toDTO(): DetoxChallengeDTO;
}
