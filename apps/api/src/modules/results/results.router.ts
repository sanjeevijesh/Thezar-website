import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';
import { computeContestantScores } from '@thezar/shared';

export const resultsRouter = Router();

// Storage for computed results
export const roundResultsStore: Record<string, any> = {
  'round-1-audition': {
    roundId: 'round-1-audition',
    roundName: 'Preliminary Audition (Tirunelveli)',
    category: 'Culinary Arts & Cooking',
    district: 'Tirunelveli',
    isProvisional: false,
    isPublished: true,
    publishedAt: '2026-02-21T18:00:00Z',
    approvedBy: 'Dr. K. Rathinam (Chief Approver)',
    rankings: [
      {
        rank: 1,
        contestantCode: 'THZ-2026-TVL-00001',
        fullName: 'Senthil Kumar',
        district: 'Tirunelveli',
        category: 'Culinary Arts & Cooking',
        aggregateScore: 94.5,
        tasteAverage: 29.0,
        creativityAverage: 19.5,
        awardTitle: 'Audition Top Scorer',
        isQualified: true,
      },
      {
        rank: 2,
        contestantCode: 'THZ-2026-TVL-00002',
        fullName: 'Ananya Ramesh',
        district: 'Tirunelveli',
        category: 'Culinary Arts & Cooking',
        aggregateScore: 91.5,
        tasteAverage: 28.0,
        creativityAverage: 18.5,
        isQualified: true,
      },
      {
        rank: 3,
        contestantCode: 'THZ-2026-TVL-00003',
        fullName: 'M. Balakrishnan',
        district: 'Tirunelveli',
        category: 'Culinary Arts & Cooking',
        aggregateScore: 88.0,
        tasteAverage: 26.5,
        creativityAverage: 18.0,
        isQualified: true,
      },
      {
        rank: 4,
        contestantCode: 'THZ-2026-TVL-00004',
        fullName: 'Kavitha Shanmugam',
        district: 'Tirunelveli',
        category: 'Culinary Arts & Cooking',
        aggregateScore: 85.5,
        tasteAverage: 25.5,
        creativityAverage: 17.5,
        isQualified: true,
      },
      {
        rank: 5,
        contestantCode: 'THZ-2026-TVL-00005',
        fullName: 'Meenakshi Sundaram',
        district: 'Tirunelveli',
        category: 'Culinary Arts & Cooking',
        aggregateScore: 82.0,
        tasteAverage: 24.5,
        creativityAverage: 16.5,
        isQualified: true,
      },
    ],
  },
};

// 1. POST /api/v1/results/compute/:round_id
resultsRouter.post(
  '/compute/:round_id',
  authGuard,
  requireRole('COMPETITION_MGR', 'CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { round_id } = req.params;

    // Sample computation simulating aggregation of multiple judges with tie-breakers
    const sampleContestants = [
      {
        registrationId: 'reg-001',
        contestantCode: 'THZ-2026-TVL-00001',
        evaluations: [
          {
            judgeId: 'judge-1',
            totalScore: 95,
            criterionScores: { 'Taste & Flavor Harmony': 29, 'Creativity & Originality': 20 },
          },
          {
            judgeId: 'judge-2',
            totalScore: 94,
            criterionScores: { 'Taste & Flavor Harmony': 29, 'Creativity & Originality': 19 },
          },
        ],
      },
      {
        registrationId: 'reg-002',
        contestantCode: 'THZ-2026-TVL-00002',
        evaluations: [
          {
            judgeId: 'judge-1',
            totalScore: 92,
            criterionScores: { 'Taste & Flavor Harmony': 28, 'Creativity & Originality': 18 },
          },
          {
            judgeId: 'judge-2',
            totalScore: 91,
            criterionScores: { 'Taste & Flavor Harmony': 28, 'Creativity & Originality': 19 },
          },
        ],
      },
    ];

    const computed = computeContestantScores(sampleContestants);

    roundResultsStore[round_id] = {
      roundId: round_id,
      isProvisional: true,
      isPublished: false,
      computedAt: new Date().toISOString(),
      rankings: computed,
    };

    return res.status(200).json({
      success: true,
      data: roundResultsStore[round_id],
      message: 'Provisional results calculated. Ready for Result Approver review.',
    });
  }
);

// 2. PATCH /api/v1/results/approve/:round_id
resultsRouter.patch(
  '/approve/:round_id',
  authGuard,
  requireRole('RESULT_APPROVER', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { round_id } = req.params;
    const existing = roundResultsStore[round_id];
    if (!existing) {
      return res.status(404).json({ success: false, error: { message: 'Round results not found' } });
    }

    existing.isProvisional = false;
    existing.approvedBy = req.user?.fullName || 'Official Result Approver';
    existing.approvedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      data: existing,
      message: 'Results approved and locked. Central Admin may now publish.',
    });
  }
);

// 3. PATCH /api/v1/results/publish/:round_id
resultsRouter.patch(
  '/publish/:round_id',
  authGuard,
  requireRole('CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { round_id } = req.params;
    const existing = roundResultsStore[round_id];
    if (!existing) {
      return res.status(404).json({ success: false, error: { message: 'Round results not found' } });
    }

    if (existing.isProvisional) {
      return res.status(400).json({
        success: false,
        error: { message: 'Cannot publish provisional results. Must be signed off by Result Approver first.' },
      });
    }

    existing.isPublished = true;
    existing.publishedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      data: existing,
      message: 'Results published successfully to Public Leaderboard.',
    });
  }
);

