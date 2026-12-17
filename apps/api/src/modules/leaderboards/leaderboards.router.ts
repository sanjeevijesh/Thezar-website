import { Router, Request, Response } from 'express';
import { roundResultsStore } from '../results/results.router.js';

export const leaderboardsRouter = Router();

leaderboardsRouter.get('/', async (req: Request, res: Response) => {
  const { round_id, district_slug, category_slug } = req.query;

  // Filter published results
  const allPublished = Object.values(roundResultsStore).filter(
    (r: any) => r.isPublished === true && r.isProvisional === false
  );

  if (allPublished.length === 0) {
    return res.status(200).json({
      success: true,
      data: [],
      message: 'No published results available at this time',
    });
  }

  const primaryResult = (round_id ? roundResultsStore[round_id as string] : allPublished[0]) || allPublished[0];

  // Sanitized output for public consumption: no email, phone, or home address
  const sanitizedRankings = (primaryResult.rankings || []).map((r: any) => ({
    rank: r.rank,
    contestantCode: r.contestantCode,
    fullName: r.fullName,
    district: r.district || 'Tirunelveli',
    category: r.category || 'Culinary Arts & Cooking',
    aggregateScore: r.aggregateScore,
    awardTitle: r.awardTitle || (r.rank === 1 ? '1st Place Winner' : undefined),
    isQualified: r.isQualified ?? true,
  }));

  res.status(200).json({
    success: true,
    data: {
      roundName: primaryResult.roundName,
      publishedAt: primaryResult.publishedAt,
      rankings: sanitizedRankings,
    },
  });
});

