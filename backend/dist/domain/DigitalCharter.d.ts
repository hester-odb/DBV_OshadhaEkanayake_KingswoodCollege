export interface CharterRuleDTO {
    readonly id: string;
    readonly category: string;
    readonly statement: string;
}
export interface DigitalCharterDTO {
    readonly id: string;
    readonly shareCode: string;
    readonly ownerAlias: string;
    readonly rules: readonly CharterRuleDTO[];
    readonly createdAt: string;
}
/**
 * Encapsulates a personal "Staying Safe Online: My Digital Rules" charter.
 */
export declare class DigitalCharter {
    #private;
    private constructor();
    static create(input: {
        ownerAlias: string;
        rules: Array<{
            category: string;
            statement: string;
        }>;
    }): DigitalCharter;
    static rehydrate(dto: DigitalCharterDTO): DigitalCharter;
    get id(): string;
    get shareCode(): string;
    toDTO(): DigitalCharterDTO;
}
