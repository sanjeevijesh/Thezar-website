import { NextRequest, NextResponse } from 'next/server';
import {
  clearSessionCookie,
  getAuthenticatedContext,
  handleApiError,
} from '@/lib/server/auth';
import { buildTotpUri, generateTotpSecret, verifyTotpCode } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ authenticated: false, user: null });
    }
    return NextResponse.json({
      authenticated: true,
      user: {
        userId: ctx.user.id,
        fullName: ctx.user.fullName,
        phone: ctx.user.phone,
        email: ctx.user.email,
        role: ctx.user.role,
        districtIds: ctx.user.districtIds || [],
        eventIds: ctx.user.eventIds || [],
        permissions: ctx.user.permissions,
        mfaEnabled: Boolean(ctx.user.mfaEnabled),
        preferredLanguage: ctx.user.preferredLanguage || 'en',
        city: ctx.user.city || '',
        districtId: ctx.user.districtId || '',
      },
    });
  } catch (err) {
    return handleApiError(err, 'Session lookup failed');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();

    // Admin TOTP MFA enrollment
    if (body.action === 'SETUP_MFA' && (ctx.user.role === 'SUPER_ADMIN' || ctx.user.role === 'DISTRICT_ADMIN')) {
      const secret = generateTotpSecret();
      await db.updateAdminGovernance(ctx.user.id, { mfaSecret: secret, mfaEnabled: false }, ctx.user.id);
      return NextResponse.json({
        success: true,
        secret,
        otpauthUri: buildTotpUri(ctx.user.email, secret),
      });
    }

    if (body.action === 'VERIFY_MFA' && (ctx.user.role === 'SUPER_ADMIN' || ctx.user.role === 'DISTRICT_ADMIN')) {
      if (!ctx.user.mfaSecret || !verifyTotpCode(ctx.user.mfaSecret, String(body.code || ''))) {
        return NextResponse.json({ success: false, error: 'Invalid authenticator code' }, { status: 400 });
      }
      await db.updateAdminGovernance(ctx.user.id, { mfaEnabled: true }, ctx.user.id);
      return NextResponse.json({ success: true, mfaEnabled: true });
    }

    const updated = await db.updateUserProfile(ctx.user.id, {
      fullName: body.fullName,
      email: body.email,
      city: body.city,
      districtId: body.districtId,
      preferredLanguage: body.preferredLanguage,
    });
    return NextResponse.json({ success: true, user: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update profile');
  }
}

export async function DELETE() {
  await clearSessionCookie();
  return NextResponse.json({ success: true });
}
