/**
 * Encapsulates a "Think Before You Click" forensic case.
 * Answer keys remain private inside the entity and are never leaked in public DTOs.
 */
export class ForensicCase {
    #record;
    constructor(record) {
        this.#record = record;
    }
    static rehydrate(record) {
        return new ForensicCase(record);
    }
    get id() {
        return this.#record.id;
    }
    toPublicDTO() {
        return Object.freeze({
            id: this.#record.id,
            title: this.#record.title,
            medium: this.#record.medium,
            difficulty: this.#record.difficulty,
            senderOrSource: this.#record.senderOrSource,
            subjectOrHeadline: this.#record.subjectOrHeadline,
            timestampLabel: this.#record.timestampLabel,
            segments: this.#record.segments.map((seg) => Object.freeze({ ...seg })),
            clueCount: this.#record.clues.length,
        });
    }
    evaluateSelection(selectedSegmentIds) {
        const validSegmentIds = new Set(this.#record.segments.map((s) => s.id));
        const uniqueSelected = Array.from(new Set(selectedSegmentIds)).filter((id) => validSegmentIds.has(id));
        const clueMap = new Map(this.#record.clues.map((c) => [c.segmentId, c]));
        const truePositives = uniqueSelected.filter((id) => clueMap.has(id));
        const falsePositives = uniqueSelected.filter((id) => !clueMap.has(id));
        const missedClues = this.#record.clues.filter((c) => !uniqueSelected.includes(c.segmentId));
        const totalClues = this.#record.clues.length;
        const rawScore = totalClues === 0
            ? 100
            : Math.max(0, Math.round(((truePositives.length - falsePositives.length * 0.5) / totalClues) * 100));
        return Object.freeze({
            caseId: this.#record.id,
            accuracyPercent: Math.min(100, rawScore),
            truePositives,
            falsePositives,
            missedClues: missedClues.map((c) => Object.freeze({ ...c })),
            allClues: this.#record.clues.map((c) => Object.freeze({ ...c })),
            takeaway: this.#record.takeaway,
        });
    }
}
