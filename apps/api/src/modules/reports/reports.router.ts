import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';

export const reportsRouter = Router();

reportsRouter.get(
  '/summary',
  authGuard,
  requireRole('CENTRAL_ADMIN', 'SUPER_ADMIN', 'COMPETITION_MGR'),
  async (req: Request, res: Response) => {
    res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalRegistrations: 1248,
          approvedApplications: 980,
          pendingVerification: 184,
          rejectedApplications: 84,
          activeDistricts: 38,
          activeCategories: 4,
          upcomingEvents: 12,
          completedEvents: 4,
          qualifiedContestants: 120,
        },
        categoryBreakdown: [
          { category: 'Culinary Arts & Cooking', count: 540, percentage: 43.3 },
          { category: 'Dance & Choreography', count: 320, percentage: 25.6 },
          { category: 'Vocal Music & Singing', count: 268, percentage: 21.5 },
          { category: 'Special Talents & Variety', count: 120, percentage: 9.6 },
        ],
        districtTopParticipation: [
          { district: 'Tirunelveli', code: 'TVL', registrations: 240 },
          { district: 'Chennai', code: 'CHE', registrations: 195 },
          { district: 'Madurai', code: 'MDU', registrations: 160 },
          { district: 'Coimbatore', code: 'CBE', registrations: 145 },
          { district: 'Tiruchirappalli', code: 'TRY', registrations: 110 },
        ],
        recentActivity: [
          { action: 'Scorecard Submitted', actor: 'Judge Chef Damu', target: 'THZ-2026-TVL-00001', time: '10m ago' },
          { action: 'Application Approved', actor: 'Nellai Coordinator', target: 'THZ-2026-TVL-00012', time: '25m ago' },
          { action: 'Check-in Recorded', actor: 'Gate Staff 1', target: 'THZ-2026-TVL-00005', time: '40m ago' },
          { action: 'Round 1 Results Published', actor: 'Central Admin', target: 'Tirunelveli Audition', time: '2h ago' },
        ],
      },
    });
  }
);

