import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';
import { scorecardSubmissionSchema } from '@thezar/validation';

export const evaluationsRouter = Router();

// Store submitted evaluations in memory for rapid retrieval
export const localEvaluations: any[] = [];

// Maximum score mapping for pilot cooking criteria
const criteriaMaxScores: Record<string, number> = {
  'crit-taste': 30,
  'crit-presentation': 20,
  'crit-creativity': 20,
  'crit-hygiene': 15,
  'crit-time': 15,
};

evaluationsRouter.post(
  '/',
  authGuard,
  requireRole('JUDGE', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const parse = scorecardSubmissionSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_SCORECARD', details: parse.error.flatten() },
      });
    }

    const { eventId, registrationId, scores, judgeComments } = parse.data;
    const judgeId = req.user?.id || 'judge-mock-1';

    // Prevent duplicate submission from the same judge
    const alreadySubmitted = localEvaluations.find(
      (e) => e.eventId === eventId && e.registrationId === registrationId && e.judgeId === judgeId
    );

    if (alreadySubmitted) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'SCORECARD_ALREADY_SUBMITTED',
          message: 'Scorecard has already been submitted and locked for this contestant',
        },
      });
    }

    // Validate score bounds against criteria maximums
    for (const item of scores) {
      const maxAllowed = criteriaMaxScores[item.criteriaId] || 100;
      if (item.score > maxAllowed) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'SCORE_EXCEEDS_MAX',
            message: `Score ${item.score} exceeds maximum allowable ${maxAllowed} for criterion ${item.criteriaId}`,
          },
        });
      }
    }

    // Calculate sum of scores
    const totalScore = Number(scores.reduce((sum, s) => sum + s.score, 0).toFixed(2));

    const evaluationRecord = {
      id: `eval-${Date.now()}`,
      eventId,
      registrationId,
      judgeId,
      judgeName: req.user?.fullName || 'Assigned Judge',
      scores,
      totalScore,
      judgeComments,
      status: 'SUBMITTED',
      submittedAt: new Date().toISOString(),
    };

    localEvaluations.push(evaluationRecord);

    return res.status(201).json({
      success: true,
      data: {
        evaluationId: evaluationRecord.id,
        totalScore,
        status: 'SUBMITTED',
        message: 'Evaluation submitted successfully and locked.',
        submittedAt: evaluationRecord.submittedAt,
      },
    });
  }
);

evaluationsRouter.get('/event/:event_id', authGuard, async (req: Request, res: Response) => {
  const { event_id } = req.params;
  const list = localEvaluations.filter((e) => e.eventId === event_id);
  res.status(200).json({ success: true, data: list, count: list.length });
});

