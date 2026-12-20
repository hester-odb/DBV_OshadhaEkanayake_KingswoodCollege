import crypto from 'node:crypto';
import { ValidationError } from './errors.js';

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

const ALLOWED_CATEGORIES = new Set(['privacy', 'boundaries', 'devices', 'sharing', 'respect']);

/**
 * Encapsulates a personal "Staying Safe Online: My Digital Rules" charter.
 */
export class DigitalCharter {
  readonly #id: string;
  readonly #shareCode: string;
  readonly #ownerAlias: string;
  readonly #rules: readonly CharterRuleDTO[];
  readonly #createdAt: string;

  private constructor(props: DigitalCharterDTO) {
    this.#id = props.id;
    this.#shareCode = props.shareCode;
    this.#ownerAlias = props.ownerAlias;
    this.#rules = Object.freeze(props.rules.map((r) => Object.freeze({ ...r })));
    this.#createdAt = props.createdAt;
  }

  static create(input: {
    ownerAlias: string;
    rules: Array<{ category: string; statement: string }>;
  }): DigitalCharter {
    const ownerAlias = input.ownerAlias.trim();
    if (ownerAlias.length < 2 || ownerAlias.length > 40) {
      throw new ValidationError('Owner alias must be between 2 and 40 characters.');
    }

    if (!Array.isArray(input.rules) || input.rules.length < 1 || input.rules.length > 12) {
      throw new ValidationError('A Digital Charter must include between 1 and 12 rules.');
    }

    const sanitizedRules: CharterRuleDTO[] = input.rules.map((rule, index) => {
      const category = String(rule.category ?? '').trim().toLowerCase();
      const statement = String(rule.statement ?? '').trim();

      if (!ALLOWED_CATEGORIES.has(category)) {
        throw new ValidationError(`Rule #${index + 1} has an invalid category.`);
      }
      if (statement.length < 6 || statement.length > 160) {
        throw new ValidationError(`Rule #${index + 1} must be between 6 and 160 characters.`);
      }

      return {
        id: `rule-${index + 1}`,
        category,
        statement,
      };
    });

    const id = crypto.randomUUID();
    const shareCode = `RES-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    return new DigitalCharter({
      id,
      shareCode,
      ownerAlias,
      rules: sanitizedRules,
      createdAt: new Date().toISOString(),
    });
  }

  static rehydrate(dto: DigitalCharterDTO): DigitalCharter {
    return new DigitalCharter(dto);
  }

  get id(): string {
    return this.#id;
  }

  get shareCode(): string {
    return this.#shareCode;
  }

  toDTO(): DigitalCharterDTO {
    return Object.freeze({
      id: this.#id,
      shareCode: this.#shareCode,
      ownerAlias: this.#ownerAlias,
      rules: this.#rules.map((rule) => Object.freeze({ ...rule })),
      createdAt: this.#createdAt,
    });
  }
}
