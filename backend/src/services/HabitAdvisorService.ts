import { ValidationError } from '../domain/errors.js';

export interface ScreenTimeInput {
  readonly studyWorkHours: number;
  readonly socialHours: number;
  readonly entertainmentHours: number;
  readonly lateNightMinutes: number;
  readonly breaksPerHour: number;
}

export interface HabitEvaluationResult {
  readonly balanceScore: number;
  readonly rhythmTier: 'Balanced Anchor' | 'Moderate Drift' | 'High Overload Risk';
  readonly totalScreenHours: number;
  readonly leisureHours: number;
  readonly offlineRestHours: number;
  readonly recommendations: readonly string[];
}

/**
 * Encapsulates screen-time rhythm calculations and healthy-habit recommendations.
 */
export class HabitAdvisorService {
  evaluate(input: ScreenTimeInput): HabitEvaluationResult {
    const study = this.#validateNumber(input.studyWorkHours, 'studyWorkHours', 0, 16);
    const social = this.#validateNumber(input.socialHours, 'socialHours', 0, 14);
    const entertainment = this.#validateNumber(input.entertainmentHours, 'entertainmentHours', 0, 14);
    const lateNight = this.#validateNumber(input.lateNightMinutes, 'lateNightMinutes', 0, 240);
    const breaks = this.#validateNumber(input.breaksPerHour, 'breaksPerHour', 0, 6);

    const totalScreenHours = Number((study + social + entertainment).toFixed(1));
    if (totalScreenHours > 20) {
      throw new ValidationError('Combined daily screen hours cannot exceed 20 hours.');
    }

    const leisureHours = Number((social + entertainment).toFixed(1));
    const offlineRestHours = Number(Math.max(0, 24 - totalScreenHours).toFixed(1));

    let score = 100;
    if (leisureHours > 2.5) {
      score -= Math.round((leisureHours - 2.5) * 11);
    }
    if (totalScreenHours > 7) {
      score -= Math.round((totalScreenHours - 7) * 5);
    }
    if (lateNight > 20) {
      score -= Math.round((lateNight - 20) * 0.35);
    }
    if (breaks < 2) {
      score -= (2 - breaks) * 7;
    }

    const balanceScore = Math.max(15, Math.min(100, score));
    const rhythmTier =
      balanceScore >= 75
        ? 'Balanced Anchor'
        : balanceScore >= 50
          ? 'Moderate Drift'
          : 'High Overload Risk';

    const recommendations = this.#buildRecommendations({
      leisureHours,
      lateNight,
      breaks,
      totalScreenHours,
    });

    return Object.freeze({
      balanceScore,
      rhythmTier,
      totalScreenHours,
      leisureHours,
      offlineRestHours,
      recommendations: Object.freeze(recommendations),
    });
  }

  #validateNumber(value: unknown, field: string, min: number, max: number): number {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < min || parsed > max) {
      throw new ValidationError(`${field} must be a number between ${min} and ${max}.`);
    }
    return parsed;
  }

  #buildRecommendations(metrics: {
    leisureHours: number;
    lateNight: number;
    breaks: number;
    totalScreenHours: number;
  }): string[] {
    const tips: string[] = [];

    if (metrics.lateNight > 30) {
      tips.push(
        `Cut late-night scrolling (${metrics.lateNight} min) by setting a 30-minute Wind-Down Dock outside your bed.`
      );
    }
    if (metrics.leisureHours > 3) {
      tips.push(
        `Reclaim 45 minutes from passive feeds (${metrics.leisureHours}h leisure) for an outdoor walk, sport, or hobby.`
      );
    }
    if (metrics.breaks < 2) {
      tips.push(
        'Adopt the 20-20-20 eye rule and stand up at least twice every hour during focused study.'
      );
    }
    if (metrics.totalScreenHours > 8) {
      tips.push('Batch messaging checks to 3 scheduled windows instead of reacting to every notification ping.');
    }
    if (tips.length === 0) {
      tips.push('Your screen rhythm is well balanced—keep protecting your offline rest and break cadence.');
    }

    return tips;
  }
}
