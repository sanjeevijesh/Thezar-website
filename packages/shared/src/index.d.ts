export interface DistrictDefinition {
    code: string;
    name: string;
    slug: string;
    zone: 'North' | 'South' | 'West' | 'Central';
    headquarters: string;
}
export declare const TAMIL_NADU_DISTRICTS: DistrictDefinition[];
export interface QRTokenPayload {
    contestantId: string;
    registrationId: string;
    contestantCode: string;
    issuedAt: number;
}
export interface RawJudgeEvaluation {
    judgeId: string;
    totalScore: number;
    criterionScores: Record<string, number>;
}
export interface ContestantEvaluationAggregate {
    registrationId: string;
    contestantCode: string;
    evaluations: RawJudgeEvaluation[];
}
export interface ComputedScoreResult {
    registrationId: string;
    contestantCode: string;
    aggregateScore: number;
    evaluationsCount: number;
    tasteAverage: number;
    creativityAverage: number;
    rank?: number;
}
export declare function computeContestantScores(contestants: ContestantEvaluationAggregate[], primaryTieBreakerCriterion?: string, secondaryTieBreakerCriterion?: string): ComputedScoreResult[];
