/**
 * Encapsulates an offline "Digital Detox" challenge.
 */
export class DetoxChallenge {
    #dto;
    constructor(dto) {
        this.#dto = Object.freeze({
            ...dto,
            steps: Object.freeze([...dto.steps]),
        });
    }
    static rehydrate(dto) {
        return new DetoxChallenge(dto);
    }
    toDTO() {
        return Object.freeze({
            ...this.#dto,
            steps: [...this.#dto.steps],
        });
    }
}
