import type { District } from '@thezar/types';

// ==============================================================================
// 1. ALL 38 TAMIL NADU DISTRICTS MASTER CONSTANT
// ==============================================================================

export interface DistrictDefinition {
  code: string;
  name: string;
  slug: string;
  zone: 'North' | 'South' | 'West' | 'Central';
  headquarters: string;
}

export const TAMIL_NADU_DISTRICTS: DistrictDefinition[] = [
  { code: 'ARI', name: 'Ariyalur', slug: 'ariyalur', zone: 'Central', headquarters: 'Ariyalur' },
  { code: 'CGL', name: 'Chengalpattu', slug: 'chengalpattu', zone: 'North', headquarters: 'Chengalpattu' },
  { code: 'CHE', name: 'Chennai', slug: 'chennai', zone: 'North', headquarters: 'Chennai' },
  { code: 'CBE', name: 'Coimbatore', slug: 'coimbatore', zone: 'West', headquarters: 'Coimbatore' },
  { code: 'CUD', name: 'Cuddalore', slug: 'cuddalore', zone: 'Central', headquarters: 'Cuddalore' },
  { code: 'DPI', name: 'Dharmapuri', slug: 'dharmapuri', zone: 'West', headquarters: 'Dharmapuri' },
  { code: 'DGL', name: 'Dindigul', slug: 'dindigul', zone: 'South', headquarters: 'Dindigul' },
  { code: 'ERD', name: 'Erode', slug: 'erode', zone: 'West', headquarters: 'Erode' },
  { code: 'KLK', name: 'Kallakurichi', slug: 'kallakurichi', zone: 'Central', headquarters: 'Kallakurichi' },
  { code: 'KAP', name: 'Kanchipuram', slug: 'kanchipuram', zone: 'North', headquarters: 'Kanchipuram' },
  { code: 'KKI', name: 'Kanyakumari', slug: 'kanyakumari', zone: 'South', headquarters: 'Nagercoil' },
  { code: 'KAR', name: 'Karur', slug: 'karur', zone: 'Central', headquarters: 'Karur' },
  { code: 'KGI', name: 'Krishnagiri', slug: 'krishnagiri', zone: 'West', headquarters: 'Krishnagiri' },
  { code: 'MDU', name: 'Madurai', slug: 'madurai', zone: 'South', headquarters: 'Madurai' },
  { code: 'MYD', name: 'Mayiladuthurai', slug: 'mayiladuthurai', zone: 'Central', headquarters: 'Mayiladuthurai' },
  { code: 'NGP', name: 'Nagapattinam', slug: 'nagapattinam', zone: 'Central', headquarters: 'Nagapattinam' },
  { code: 'NMK', name: 'Namakkal', slug: 'namakkal', zone: 'West', headquarters: 'Namakkal' },
  { code: 'NLG', name: 'Nilgiris', slug: 'nilgiris', zone: 'West', headquarters: 'Udhagamandalam' },
  { code: 'PER', name: 'Perambalur', slug: 'perambalur', zone: 'Central', headquarters: 'Perambalur' },
  { code: 'PDK', name: 'Pudukkottai', slug: 'pudukkottai', zone: 'Central', headquarters: 'Pudukkottai' },
  { code: 'RMD', name: 'Ramanathapuram', slug: 'ramanathapuram', zone: 'South', headquarters: 'Ramanathapuram' },
  { code: 'RNP', name: 'Ranipet', slug: 'ranipet', zone: 'North', headquarters: 'Ranipet' },
  { code: 'SLM', name: 'Salem', slug: 'salem', zone: 'West', headquarters: 'Salem' },
  { code: 'SVG', name: 'Sivaganga', slug: 'sivaganga', zone: 'South', headquarters: 'Sivaganga' },
  { code: 'TKS', name: 'Tenkasi', slug: 'tenkasi', zone: 'South', headquarters: 'Tenkasi' },
  { code: 'TNJ', name: 'Thanjavur', slug: 'thanjavur', zone: 'Central', headquarters: 'Thanjavur' },
  { code: 'THN', name: 'Theni', slug: 'theni', zone: 'South', headquarters: 'Theni' },
  { code: 'TUT', name: 'Thoothukudi', slug: 'thoothukudi', zone: 'South', headquarters: 'Thoothukudi' },
  { code: 'TRY', name: 'Tiruchirappalli', slug: 'tiruchirappalli', zone: 'Central', headquarters: 'Tiruchirappalli' },
  { code: 'TVL', name: 'Tirunelveli', slug: 'tirunelveli', zone: 'South', headquarters: 'Tirunelveli' },
  { code: 'TPR', name: 'Tirupathur', slug: 'tirupathur', zone: 'North', headquarters: 'Tirupathur' },
  { code: 'TPU', name: 'Tiruppur', slug: 'tiruppur', zone: 'West', headquarters: 'Tiruppur' },
  { code: 'TLR', name: 'Tiruvallur', slug: 'tiruvallur', zone: 'North', headquarters: 'Tiruvallur' },
  { code: 'TVM', name: 'Tiruvannamalai', slug: 'tiruvannamalai', zone: 'North', headquarters: 'Tiruvannamalai' },
  { code: 'TVR', name: 'Tiruvarur', slug: 'tiruvarur', zone: 'Central', headquarters: 'Tiruvarur' },
  { code: 'VEL', name: 'Vellore', slug: 'vellore', zone: 'North', headquarters: 'Vellore' },
  { code: 'VLP', name: 'Viluppuram', slug: 'viluppuram', zone: 'North', headquarters: 'Viluppuram' },
  { code: 'VNR', name: 'Virudhunagar', slug: 'virudhunagar', zone: 'South', headquarters: 'Virudhunagar' }
];

// ------------------------------------------------------------------------------
// 2. CRYPTOGRAPHIC QR TOKEN PAYLOAD SPECIFICATION
// ------------------------------------------------------------------------------

export interface QRTokenPayload {
  contestantId: string;
  registrationId: string;
  contestantCode: string;
  issuedAt: number;
}

// ------------------------------------------------------------------------------
// 3. SCORING & TIE-BREAKER CALCULATIONS
// ------------------------------------------------------------------------------

export interface RawJudgeEvaluation {
  judgeId: string;
  totalScore: number;
  criterionScores: Record<string, number>; // criteria_name -> score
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

export function computeContestantScores(
  contestants: ContestantEvaluationAggregate[],
  primaryTieBreakerCriterion = 'Taste & Flavor Harmony',
  secondaryTieBreakerCriterion = 'Creativity & Originality'
): ComputedScoreResult[] {
  const results: ComputedScoreResult[] = contestants.map((c) => {
    if (c.evaluations.length === 0) {
      return {
        registrationId: c.registrationId,
        contestantCode: c.contestantCode,
        aggregateScore: 0,
        evaluationsCount: 0,
        tasteAverage: 0,
        creativityAverage: 0,
      };
    }

    const totalSum = c.evaluations.reduce((sum, e) => sum + e.totalScore, 0);
    const aggregateScore = Number((totalSum / c.evaluations.length).toFixed(2));

    const tasteSum = c.evaluations.reduce(
      (sum, e) => sum + (e.criterionScores[primaryTieBreakerCriterion] || 0),
      0
    );
    const tasteAverage = Number((tasteSum / c.evaluations.length).toFixed(2));

    const creativitySum = c.evaluations.reduce(
      (sum, e) => sum + (e.criterionScores[secondaryTieBreakerCriterion] || 0),
      0
    );
    const creativityAverage = Number((creativitySum / c.evaluations.length).toFixed(2));

    return {
      registrationId: c.registrationId,
      contestantCode: c.contestantCode,
      aggregateScore,
      evaluationsCount: c.evaluations.length,
      tasteAverage,
      creativityAverage,
    };
  });

  // Sort with tie-breaker logic:
  // 1. Highest aggregateScore
  // 2. Highest primary tie-breaker (Taste)
  // 3. Highest secondary tie-breaker (Creativity)
  results.sort((a, b) => {
    if (b.aggregateScore !== a.aggregateScore) {
      return b.aggregateScore - a.aggregateScore;
    }
    if (b.tasteAverage !== a.tasteAverage) {
      return b.tasteAverage - a.tasteAverage;
    }
    return b.creativityAverage - a.creativityAverage;
  });

  // Assign Ranks
  results.forEach((r, idx) => {
    r.rank = idx + 1;
  });

  return results;
}

