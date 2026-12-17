import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { verifyTotpCode } from '@/lib/server/crypto';
import { handleApiError, setSessionCookie } from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const adminLoginSchema = z.object({
  email: z.string().trim().min(2, 'Admin username or email is required'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  mfaCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Valid email and password are required.' },
        { status: 400 }
      );
    }

    const cleanEmail = parsed.data.email.trim().toLowerCase();
    const ip = req.headers.get('x-forwarded-for') || 'unknown';
    const allowed = await db.checkRateLimit(`admin:login:${cleanEmail}:${ip}`, 8, 15 * 60 * 1000);
    if (!allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many login attempts. Please wait 15 minutes before retrying.' },
        { status: 429 }
      );
    }

    const adminUser = await db.verifyAdminCredentials(cleanEmail, parsed.data.password);
    if (!adminUser) {
      await db.logAudit({
        actorId: null,
        actorRole: 'UNKNOWN',
        action: 'ADMIN_LOGIN_FAILED',
        entityType: 'AUTH',
        details: { email: cleanEmail, ip },
      });
      return NextResponse.json(
        { success: false, error: 'Invalid administrator credentials or inactive account.' },
        { status: 401 }
      );
    }

    if (adminUser.mfaEnabled && adminUser.mfaSecret) {
      if (!parsed.data.mfaCode) {
        return NextResponse.json(
          {
            success: false,
            mfaRequired: true,
            error: 'Enter the 6-digit authenticator code to complete sign-in.',
          },
          { status: 401 }
        );
      }
      if (!verifyTotpCode(adminUser.mfaSecret, parsed.data.mfaCode)) {
        return NextResponse.json(
          { success: false, mfaRequired: true, error: 'Invalid MFA verification code.' },
          { status: 401 }
        );
      }
    }

    // Role, district assignments, and permissions are ALWAYS loaded from DB — never from browser payload
    await setSessionCookie({
      userId: adminUser.id,
      fullName: adminUser.fullName,
      phone: adminUser.phone,
      email: adminUser.email,
      role: adminUser.role,
      tokenVersion: adminUser.tokenVersion,
      ipAddress: ip,
      userAgent: req.headers.get('user-agent') || undefined,
    });

    await db.logAudit({
      actorId: adminUser.id,
      actorRole: adminUser.role,
      action: 'ADMIN_LOGIN',
      entityType: 'AUTH',
      entityId: adminUser.id,
      details: { email: adminUser.email, role: adminUser.role },
    });

    return NextResponse.json({
      success: true,
      user: {
        userId: adminUser.id,
        fullName: adminUser.fullName,
        email: adminUser.email,
        role: adminUser.role,
        districtIds: adminUser.districtIds || [],
        permissions: adminUser.permissions,
      },
    });
  } catch (err) {
    return handleApiError(err, 'Admin login failed');
  }
}
