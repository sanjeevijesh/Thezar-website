import { Router, Request, Response } from 'express';
import { authGuard, requireRole } from '../../guards/auth.js';

export const notificationsRouter = Router();

const notificationLogs = [
  {
    id: 'notif-1',
    channel: 'SMS',
    recipient: '+919876543210',
    templateCode: 'REGISTRATION_SUBMITTED',
    status: 'SENT',
    sentAt: '2026-02-01T10:00:00Z',
    message: 'Vanakkam Senthil! Your registration for Thezar Cooking (TVL) is submitted. Code: THZ-2026-TVL-00001.',
  },
  {
    id: 'notif-2',
    channel: 'WHATSAPP',
    recipient: '+919876543210',
    templateCode: 'APPLICATION_APPROVED',
    status: 'SENT',
    sentAt: '2026-02-03T14:30:00Z',
    message: 'Congratulations! Your application has been verified. Download your QR Pass from the contestant portal.',
  },
];

notificationsRouter.get(
  '/logs',
  authGuard,
  requireRole('CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    res.status(200).json({ success: true, data: notificationLogs });
  }
);

notificationsRouter.post(
  '/broadcast',
  authGuard,
  requireRole('CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { district_id, category_code, channel, message } = req.body;
    if (!channel || !message) {
      return res.status(400).json({ success: false, error: { message: 'Channel and message are required' } });
    }

    const job = {
      id: `notif-${Date.now()}`,
      channel,
      recipient: `Broadcast to ${category_code || 'ALL'} in ${district_id || 'STATEWIDE'}`,
      templateCode: 'BROADCAST_ANNOUNCEMENT',
      status: 'SENT',
      sentAt: new Date().toISOString(),
      message,
    };

    notificationLogs.unshift(job);

    res.status(200).json({
      success: true,
      data: job,
      message: 'Broadcast notification queued successfully for background processing.',
    });
  }
);

