import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { hashOtp } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';
import { handleApiError } from '@/lib/server/auth';
import { isSmsProviderConfigured, sendOtpSms } from '@/lib/server/sms';

const sendOtpSchema = z.object({
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  fullName: z.string().min(2).max(120).optional(),
  email: z.string().email().optional().or(z.literal('')),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = sendOtpSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid mobile number' },
        { status: 400 }
      );
    }

    const { phone, fullName, email } = parsed.data;
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const rateAllowed = await db.checkRateLimit(`otp:send:${phone}:${ip}`, 5, 10 * 60 * 1000);
    if (!rateAllowed) {
      return NextResponse.json(
        { success: false, error: 'Too many OTP requests. Please try again in a few minutes.' },
        { status: 429 }
      );
    }

    const existing = await db.getOtpChallenge(phone);
    const now = Date.now();
    if (existing && now - existing.lastSentAt < 30_000) {
      const waitSec = Math.ceil((30_000 - (now - existing.lastSentAt)) / 1000);
      return NextResponse.json(
        { success: false, error: `Please wait ${waitSec}s before requesting another OTP.` },
        { status: 429 }
      );
    }

    const smsConfigured = isSmsProviderConfigured();
    if (!smsConfigured && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        {
          success: false,
          code: 'SMS_PROVIDER_UNCONFIGURED',
          error:
            'SMS OTP provider is not configured on this server. Configure MSG91 or Twilio credentials.',
        },
        { status: 503 }
      );
    }

    const otp = String(crypto.randomInt(100000, 999999));
    const otpHash = hashOtp(phone, otp);

    await db.saveOtpChallenge({
      phone,
      otpHash,
      expiresAt: now + 5 * 60 * 1000,
      attempts: 0,
      lastSentAt: now,
      fullName,
      email: email || undefined,
    });

    const smsResult = await sendOtpSms(phone, otp);
    if (!smsResult.sent) {
      return NextResponse.json(
        {
          success: false,
          error: smsResult.error || 'Failed to dispatch verification SMS.',
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      provider: smsResult.provider,
      message: smsConfigured
        ? `Verification code sent to +91 ${phone}.`
        : `Development mode: OTP generated for +91 ${phone}.`,
      ...(process.env.NODE_ENV !== 'production' && !smsConfigured ? { devOtp: otp, devMode: true } : {}),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to send OTP');
  }
}
