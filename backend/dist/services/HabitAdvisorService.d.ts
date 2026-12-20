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
export declare class HabitAdvisorService {
    #private;
    evaluate(input: ScreenTimeInput): HabitEvaluationResult;
}
