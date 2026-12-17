import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyOtpHash } from '@/lib/server/crypto';
import { handleApiError, setSessionCookie } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const verifySchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Invalid mobile number'),
  otp: z.string().regex(/^\d{6}$/, 'Enter the 6-digit verification code'),
  fullName: z.string().min(2).max(120).optional(),
  email: z.string().email().optional().or(z.literal('')),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid verification payload' },
        { status: 400 }
      );
    }

    const { phone, otp, fullName, email } = parsed.data;
    const rateAllowed = await db.checkRateLimit(`otp:verify:${phone}`, 10, 10 * 60 * 1000);
    if (!rateAllowed) {
      return NextResponse.json(
        { success: false, error: 'Too many verification attempts. Please try again later.' },
        { status: 429 }
      );
    }

    const challenge = await db.getOtpChallenge(phone);
    if (!challenge) {
      return NextResponse.json(
        { success: false, error: 'No active verification request found. Please request a new OTP.' },
        { status: 400 }
      );
    }

    if (Date.now() > challenge.expiresAt) {
      await db.deleteOtpChallenge(phone);
      return NextResponse.json(
        { success: false, error: 'Verification code has expired. Please request a new OTP.' },
        { status: 400 }
      );
    }

    if (challenge.attempts >= 5) {
      return NextResponse.json(
        { success: false, error: 'Too many invalid attempts. Please request a new OTP.' },
        { status: 429 }
      );
    }

    const isValid = verifyOtpHash(phone, otp, challenge.otpHash);
    if (!isValid) {
      await db.incrementOtpAttempts(phone);
      return NextResponse.json(
        { success: false, error: 'Incorrect verification code. Please check and try again.' },
        { status: 401 }
      );
    }

    await db.deleteOtpChallenge(phone);

    const account = await db.upsertParticipantByPhone({
      phone,
      fullName: fullName || challenge.fullName,
      email: email || challenge.email,
    });

    if (!account.isActive) {
      return NextResponse.json(
        { success: false, error: 'Your account is currently deactivated. Contact THEZAR Support.' },
        { status: 403 }
      );
    }

    await setSessionCookie({
      userId: account.id,
      fullName: account.fullName,
      phone: account.phone,
      email: account.email,
      role: account.role,
      tokenVersion: account.tokenVersion,
      ipAddress: req.headers.get('x-forwarded-for') || undefined,
      userAgent: req.headers.get('user-agent') || undefined,
    });

    return NextResponse.json({
      success: true,
      user: {
        userId: account.id,
        fullName: account.fullName,
        phone: account.phone,
        email: account.email,
        role: account.role,
      },
    });
  } catch (err) {
    return handleApiError(err, 'Verification failed');
  }
}
