import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';

export const eventsRouter = Router();

const sampleEvents = [
  {
    id: 'evt-tvl-cooking-round1',
    title: 'Tirunelveli Culinary Audition - Batch A',
    round_name: 'Preliminary Audition',
    round_number: 1,
    district_code: 'TVL',
    district_name: 'Tirunelveli',
    category_name: 'Culinary Arts & Cooking',
    venue_name: 'Nellai Grand Convention Center & Culinary Hall',
    venue_address: 'South Bypass Road, Vannarpettai, Tirunelveli',
    start_time: '2026-02-20T09:00:00+05:30',
    end_time: '2026-02-20T17:00:00+05:30',
    status: 'IN_PROGRESS',
    registered_count: 45,
    checked_in_count: 38,
    absent_count: 7,
    active_judges: 3,
    evaluations_submitted: 32,
  },
];

eventsRouter.get('/', async (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: sampleEvents });
});

eventsRouter.get('/:id/control-room', authGuard, async (req: Request, res: Response) => {
  const { id } = req.params;
  const evt = sampleEvents.find((e) => e.id === id) || sampleEvents[0];

  res.status(200).json({
    success: true,
    data: {
      event: evt,
      kpis: {
        totalRegistered: evt.registered_count,
        checkedIn: evt.checked_in_count,
        pendingArrival: evt.registered_count - evt.checked_in_count - evt.absent_count,
        absent: evt.absent_count,
        checkInPercentage: Math.round((evt.checked_in_count / evt.registered_count) * 100),
      },
      judgingProgress: {
        assignedJudges: evt.active_judges,
        evaluationsSubmitted: evt.evaluations_submitted,
        evaluationsPending: evt.checked_in_count * evt.active_judges - evt.evaluations_submitted,
      },
      currentSlot: {
        slotNumber: 5,
        contestantCode: 'THZ-2026-TVL-00005',
        contestantName: 'Meenakshi Sundaram',
        dish: 'Tirunelveli Sodhi & Idiyappam',
        timeRemainingSeconds: 420,
      },
    },
  });
});

eventsRouter.patch(
  '/:id/status',
  authGuard,
  requireRole('EVENT_MGR', 'CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!['READY', 'IN_PROGRESS', 'PAUSED', 'COMPLETED', 'CANCELLED'].includes(status)) {
      return res.status(400).json({ success: false, error: { message: 'Invalid event status' } });
    }

    const evt = sampleEvents.find((e) => e.id === id) || sampleEvents[0];
    evt.status = status;

    res.status(200).json({
      success: true,
      data: {
        eventId: evt.id,
        status: evt.status,
        updatedAt: new Date().toISOString(),
      },
    });
  }
);

