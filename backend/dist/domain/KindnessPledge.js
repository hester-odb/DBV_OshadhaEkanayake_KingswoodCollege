import crypto from 'node:crypto';
import { ValidationError } from './errors.js';
const VALID_CATEGORIES = new Set(['upstander', 'empathy', 'respect', 'inclusion']);
const BLOCKED_TERMS = ['hate', 'kill', 'stupid', 'loser', 'harass'];
/**
 * Encapsulates a community pledge for "Be Kind Online: Stop Cyberbullying".
 */
export class KindnessPledge {
    #id;
    #author;
    #message;
    #category;
    #cheers;
    #createdAt;
    constructor(props) {
        this.#id = props.id;
        this.#author = props.author;
        this.#message = props.message;
        this.#category = props.category;
        this.#cheers = props.cheers;
        this.#createdAt = props.createdAt;
    }
    static create(input) {
        const author = input.author.trim() || 'Anonymous Ally';
        if (author.length < 2 || author.length > 32) {
            throw new ValidationError('Author name must be between 2 and 32 characters.');
        }
        const message = input.message.trim();
        if (message.length < 8 || message.length > 220) {
            throw new ValidationError('Pledge message must be between 8 and 220 characters.');
        }
        const lowered = message.toLowerCase();
        if (BLOCKED_TERMS.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(lowered))) {
            throw new ValidationError('Please keep pledges constructive, respectful, and supportive.');
        }
        const category = input.category.trim().toLowerCase();
        if (!VALID_CATEGORIES.has(category)) {
            throw new ValidationError('Invalid pledge category.');
        }
        return new KindnessPledge({
            id: crypto.randomUUID(),
            author,
            message,
            category,
            cheers: 1,
            createdAt: new Date().toISOString(),
        });
    }
    static rehydrate(dto) {
        return new KindnessPledge(dto);
    }
    get id() {
        return this.#id;
    }
    cheer() {
        this.#cheers += 1;
        return this.#cheers;
    }
    toDTO() {
        return Object.freeze({
            id: this.#id,
            author: this.#author,
            message: this.#message,
            category: this.#category,
            cheers: this.#cheers,
            createdAt: this.#createdAt,
        });
    }
}
