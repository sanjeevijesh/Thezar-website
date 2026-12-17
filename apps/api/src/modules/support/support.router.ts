import { Router, Request, Response } from 'express';
import { authGuard } from '../../guards/auth.js';

export const supportRouter = Router();

const tickets: any[] = [
  {
    id: 'tkt-001',
    userId: '00000000-0000-0000-0000-000000000001',
    category: 'DOCUMENTS',
    subject: 'Request to update signature dish name',
    status: 'OPEN',
    priority: 'NORMAL',
    createdAt: '2026-02-05T11:00:00Z',
    messages: [
      {
        id: 'msg-1',
        sender: 'Senthil Kumar',
        text: 'Vanakkam, I would like to update my signature dish from Mutton Sukka to Nellai Halwa Dumpling.',
        time: '2026-02-05T11:00:00Z',
      },
    ],
  },
];

supportRouter.get('/tickets', authGuard, async (req: Request, res: Response) => {
  res.status(200).json({ success: true, data: tickets });
});

supportRouter.post('/tickets', authGuard, async (req: Request, res: Response) => {
  const { category, subject, message } = req.body;
  if (!subject || !message) {
    return res.status(400).json({ success: false, error: { message: 'Subject and message are required' } });
  }

  const newTicket = {
    id: `tkt-${Date.now()}`,
    userId: req.user?.id,
    category: category || 'GENERAL',
    subject,
    status: 'OPEN',
    priority: 'NORMAL',
    createdAt: new Date().toISOString(),
    messages: [
      {
        id: `msg-${Date.now()}`,
        sender: req.user?.fullName || 'Contestant',
        text: message,
        time: new Date().toISOString(),
      },
    ],
  };

  tickets.unshift(newTicket);
  res.status(201).json({ success: true, data: newTicket });
});

