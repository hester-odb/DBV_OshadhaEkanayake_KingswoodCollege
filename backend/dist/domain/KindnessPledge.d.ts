export type PledgeCategory = 'upstander' | 'empathy' | 'respect' | 'inclusion';
export interface KindnessPledgeDTO {
    readonly id: string;
    readonly author: string;
    readonly message: string;
    readonly category: PledgeCategory;
    readonly cheers: number;
    readonly createdAt: string;
}
/**
 * Encapsulates a community pledge for "Be Kind Online: Stop Cyberbullying".
 */
export declare class KindnessPledge {
    #private;
    private constructor();
    static create(input: {
        author: string;
        message: string;
        category: string;
    }): KindnessPledge;
    static rehydrate(dto: KindnessPledgeDTO): KindnessPledge;
    get id(): string;
    cheer(): number;
    toDTO(): KindnessPledgeDTO;
}
