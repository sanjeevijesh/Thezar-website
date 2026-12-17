import { Router, Request, Response } from 'express';
import { authGuard } from '../../guards/auth.js';
import { generateSecureQRToken } from '../../common/qr.js';
import { config } from '../../config/index.js';

export const contestantsRouter = Router();

contestantsRouter.get('/me', authGuard, async (req: Request, res: Response) => {
  const user = req.user!;

  const contestantCode = 'THZ-2026-TVL-00001';
  const registrationId = 'reg-pilot-tvl-001';

  // Generate cryptographic signed QR token
  const qrToken = generateSecureQRToken(
    {
      contestantId: user.id,
      registrationId,
      contestantCode,
      issuedAt: Date.now(),
    },
    config.qrSigningSecret
  );

  res.status(200).json({
    success: true,
    data: {
      profile: {
        id: user.id,
        fullName: user.fullName,
        phone: user.phone,
        email: user.email,
        district: 'Tirunelveli',
        avatarUrl: null,
      },
      activeRegistration: {
        registrationId,
        contestantCode,
        category: 'Cooking',
        categoryCode: 'COOKING',
        district: 'Tirunelveli',
        districtCode: 'TVL',
        season: 'Thezar Season 2026',
        status: 'APPROVED',
        journeyStep: 'AUDITION_SCHEDULED',
        journeyTimeline: [
          { step: 'REGISTRATION_SUBMITTED', title: 'Application Submitted', completed: true, date: '2026-02-01' },
          { step: 'APPLICATION_VERIFIED', title: 'District Verified', completed: true, date: '2026-02-03' },
          { step: 'AUDITION_SCHEDULED', title: 'Audition Scheduled', completed: true, current: true, date: '2026-02-20' },
          { step: 'AUDITION_COMPLETED', title: 'Preliminary Round', completed: false },
          { step: 'QUALIFIED', title: 'District Semi-Final', completed: false },
          { step: 'DISTRICT_FINAL', title: 'Tirunelveli Final', completed: false },
          { step: 'GRAND_FINALE', title: 'Chennai Grand Finale', completed: false },
        ],
      },
      digitalPass: {
        contestantCode,
        qrToken,
        qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrToken)}`,
        reportingTime: '2026-02-20T09:00:00+05:30',
        venue: 'Nellai Grand Convention Center & Culinary Hall, Tirunelveli',
        instructions: 'Please bring your photo ID, signature ingredients, and report 30 minutes prior to call time.',
      },
    },
  });
});

