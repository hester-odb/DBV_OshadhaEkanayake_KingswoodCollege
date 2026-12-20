export interface PasswordAnalysis {
  readonly score: number;
  readonly strengthLabel: 'Critical Risk' | 'Weak' | 'Fair' | 'Strong' | 'Fortress';
  readonly entropyBits: number;
  readonly crackTimeEstimate: string;
  readonly warnings: readonly string[];
  readonly passedChecks: readonly string[];
}

const COMMON_WEAK_PATTERNS = [
  'password',
  '123456',
  'qwerty',
  'admin',
  'letmein',
  'welcome',
  'pass123',
];

const PASSPHRASE_WORDS = [
  'anchor',
  'beacon',
  'cedar',
  'compass',
  'ember',
  'falcon',
  'granite',
  'harbor',
  'horizon',
  'lantern',
  'meadow',
  'nebula',
  'orbit',
  'quartz',
  'river',
  'summit',
  'timber',
  'velvet',
  'whisper',
  'zenith',
];

/**
 * Encapsulates 100% client-side zero-knowledge password analysis and passphrase generation.
 */
export class PasswordDefenseEngine {
  analyze(candidate: string): PasswordAnalysis {
    if (!candidate) {
      return Object.freeze({
        score: 0,
        strengthLabel: 'Critical Risk',
        entropyBits: 0,
        crackTimeEstimate: 'Instant',
        warnings: Object.freeze(['Enter a test password or generate a passphrase below.']),
        passedChecks: Object.freeze([]),
      });
    }

    const poolSize = this.#estimatePoolSize(candidate);
    const rawEntropy = Math.round(candidate.length * Math.log2(Math.max(1, poolSize)));
    const warnings: string[] = [];
    const passedChecks: string[] = [];

    let penalty = 0;

    if (candidate.length >= 14) {
      passedChecks.push('14+ characters resists brute-force guessing.');
    } else if (candidate.length >= 10) {
      passedChecks.push('10+ characters meets baseline length.');
    } else {
      warnings.push('Too short: aim for at least 12–16 characters.');
      penalty += 25;
    }

    if (/[A-Z]/.test(candidate) && /[a-z]/.test(candidate)) {
      passedChecks.push('Uses mixed uppercase and lowercase letters.');
    } else {
      warnings.push('Mix uppercase and lowercase letters or words.');
    }

    if (/\d/.test(candidate) && /[^A-Za-z0-9]/.test(candidate)) {
      passedChecks.push('Includes digits and special symbols.');
    }

    const lowered = candidate.toLowerCase();
    if (COMMON_WEAK_PATTERNS.some((pattern) => lowered.includes(pattern))) {
      warnings.push('Contains a common leaked dictionary sequence.');
      penalty += 35;
    }

    if (/(.)\1{2,}/.test(candidate)) {
      warnings.push('Avoid repeating the same character 3+ times in a row.');
      penalty += 15;
    }

    const effectiveEntropy = Math.max(0, rawEntropy - penalty);
    const score = Math.max(5, Math.min(100, Math.round((effectiveEntropy / 85) * 100)));

    const strengthLabel =
      score >= 85
        ? 'Fortress'
        : score >= 68
          ? 'Strong'
          : score >= 45
            ? 'Fair'
            : score >= 25
              ? 'Weak'
              : 'Critical Risk';

    return Object.freeze({
      score,
      strengthLabel,
      entropyBits: effectiveEntropy,
      crackTimeEstimate: this.#formatCrackTime(effectiveEntropy),
      warnings: Object.freeze(warnings),
      passedChecks: Object.freeze(passedChecks),
    });
  }

  generatePassphrase(wordCount: number = 4): string {
    const words: string[] = [];
    const buffer = new Uint32Array(wordCount + 1);
    window.crypto.getRandomValues(buffer);

    for (let i = 0; i < wordCount; i++) {
      const word = PASSPHRASE_WORDS[buffer[i] % PASSPHRASE_WORDS.length];
      words.push(word.charAt(0).toUpperCase() + word.slice(1));
    }

    const suffixNum = (buffer[wordCount] % 90) + 10;
    return `${words.join('-')}-${suffixNum}!`;
  }

  #estimatePoolSize(value: string): number {
    let pool = 0;
    if (/[a-z]/.test(value)) pool += 26;
    if (/[A-Z]/.test(value)) pool += 26;
    if (/\d/.test(value)) pool += 10;
    if (/[^A-Za-z0-9]/.test(value)) pool += 32;
    return pool;
  }

  #formatCrackTime(entropyBits: number): string {
    if (entropyBits < 28) return 'Under 1 second';
    if (entropyBits < 40) return 'Minutes to hours';
    if (entropyBits < 56) return 'Months to a few years';
    if (entropyBits < 72) return 'Centuries (offline GPU resistant)';
    return 'Millions of years';
  }
}
