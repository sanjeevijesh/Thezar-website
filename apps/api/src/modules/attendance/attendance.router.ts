import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';
import { qrCheckInSchema } from '@thezar/validation';
import { verifySecureQRToken } from '../../common/qr.js';
import { config } from '../../config/index.js';

export const attendanceRouter = Router();

const checkInLogs: any[] = [
  {
    id: 'att-1',
    eventId: 'evt-tvl-cooking-round1',
    contestantCode: 'THZ-2026-TVL-00001',
    fullName: 'Senthil Kumar',
    status: 'CHECKED_IN',
    checkedInAt: '2026-02-20T08:45:00+05:30',
    checkedInBy: 'Staff Operator 1',
  },
  {
    id: 'att-2',
    eventId: 'evt-tvl-cooking-round1',
    contestantCode: 'THZ-2026-TVL-00002',
    fullName: 'Ananya Ramesh',
    status: 'CHECKED_IN',
    checkedInAt: '2026-02-20T08:52:00+05:30',
    checkedInBy: 'Staff Operator 1',
  },
];

attendanceRouter.post(
  '/check-in',
  authGuard,
  requireRole('CHECKIN_STAFF', 'EVENT_MGR', 'DISTRICT_COORD', 'CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const parse = qrCheckInSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_INPUT', details: parse.error.flatten() },
      });
    }

    const { qrToken, eventId, notes } = parse.data;

    let contestantCode = qrToken;

    // Check if token is cryptographic format (base64.signature)
    if (qrToken.includes('.')) {
      const verified = verifySecureQRToken(qrToken, config.qrSigningSecret);
      if (verified) {
        contestantCode = verified.contestantCode;
      } else {
        return res.status(400).json({
          success: false,
          error: { code: 'INVALID_QR_TOKEN', message: 'Cryptographic signature verification failed' },
        });
      }
    }

    // Check for duplicate scan
    const existing = checkInLogs.find(
      (log) => log.eventId === eventId && log.contestantCode === contestantCode
    );

    if (existing) {
      return res.status(409).json({
        success: false,
        error: {
          code: 'ALREADY_CHECKED_IN',
          message: `Contestant ${contestantCode} was already checked in at ${existing.checkedInAt}`,
          existingRecord: existing,
        },
      });
    }

    const newRecord = {
      id: `att-${Date.now()}`,
      eventId,
      contestantCode,
      fullName: `Contestant (${contestantCode})`,
      status: 'CHECKED_IN',
      checkedInAt: new Date().toISOString(),
      checkedInBy: req.user?.fullName || 'Check-in Staff',
      notes,
    };

    checkInLogs.unshift(newRecord);

    return res.status(200).json({
      success: true,
      data: {
        record: newRecord,
        message: `Successfully checked in contestant ${contestantCode}`,
      },
    });
  }
);

attendanceRouter.get('/event/:event_id', authGuard, async (req: Request, res: Response) => {
  const { event_id } = req.params;
  const list = checkInLogs.filter((l) => l.eventId === event_id);
  res.status(200).json({ success: true, data: list, count: list.length });
});

