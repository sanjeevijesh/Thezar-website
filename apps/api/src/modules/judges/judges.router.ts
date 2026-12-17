import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';

export const judgesRouter = Router();

judgesRouter.get(
  '/my-assignments',
  authGuard,
  requireRole('JUDGE', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        judgeName: req.user?.fullName || 'Chef S. Damodharan (Guest Judge)',
        assignedEvent: {
          id: 'evt-tvl-cooking-round1',
          title: 'Tirunelveli Culinary Audition - Batch A',
          roundName: 'Preliminary Audition',
          category: 'Culinary Arts & Cooking',
          district: 'Tirunelveli',
          venue: 'Nellai Grand Convention Center & Culinary Hall',
        },
        criteria: [
          { id: 'crit-taste', name: 'Taste & Flavor Harmony', maxScore: 30, weight: 30 },
          { id: 'crit-presentation', name: 'Presentation & Plating', maxScore: 20, weight: 20 },
          { id: 'crit-creativity', name: 'Creativity & Originality', maxScore: 20, weight: 20 },
          { id: 'crit-hygiene', name: 'Hygiene & Food Safety', maxScore: 15, weight: 15 },
          { id: 'crit-time', name: 'Time Management', maxScore: 15, weight: 15 },
        ],
        contestants: [
          {
            registrationId: 'reg-001',
            contestantCode: 'THZ-2026-TVL-00001',
            fullName: 'Senthil Kumar',
            dish: 'Tirunelveli Special Halwa & Mutton Sukka',
            status: 'CHECKED_IN',
            evaluationStatus: 'PENDING',
          },
          {
            registrationId: 'reg-002',
            contestantCode: 'THZ-2026-TVL-00002',
            fullName: 'Ananya Ramesh',
            dish: 'Karisal Kootu & Thinai Pongal',
            status: 'CHECKED_IN',
            evaluationStatus: 'SUBMITTED',
            totalScore: 91.5,
          },
          {
            registrationId: 'reg-003',
            contestantCode: 'THZ-2026-TVL-00003',
            fullName: 'M. Balakrishnan',
            dish: 'Chettinad Kozhi Biryani',
            status: 'CHECKED_IN',
            evaluationStatus: 'PENDING',
          },
        ],
      },
    });
  }
);

