import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { signSessionToken, verifySessionToken, type SessionPayload } from './crypto';
import { db } from './db';
import { DatabaseConfigurationError } from './store';
import type { AdminPermissions, AppRole, ThezarEvent, UserAccount } from '../types';
import { SUPER_ADMIN_PERMISSIONS } from '../types';

export const SESSION_COOKIE_NAME = 'thezar_session';

export interface AuthenticatedContext {
  session: SessionPayload;
  user: UserAccount;
}

export async function getSessionUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

/**
 * Resolves the live database user account for the current session cookie,
 * verifying account active status, tokenVersion, and session revocation.
 */
export async function getAuthenticatedContext(): Promise<AuthenticatedContext | null> {
  const session = await getSessionUser();
  if (!session) return null;

  try {
    const [user, revoked] = await Promise.all([
      db.getUserById(session.userId),
      session.jti ? db.isSessionRevoked(session.jti) : Promise.resolve(false),
    ]);

    if (!user || !user.isActive || revoked) {
      return null;
    }

    if ((user.tokenVersion || 1) !== (session.tokenVersion || 1)) {
      return null;
    }

    return { session, user };
  } catch (err) {
    if (err instanceof DatabaseConfigurationError) {
      throw err;
    }
    return null;
  }
}

export async function setSessionCookie(user: {
  userId: string;
  fullName: string;
  phone: string;
  email: string;
  role: AppRole;
  tokenVersion?: number;
  ipAddress?: string;
  userAgent?: string;
}): Promise<{ jti: string; exp: number }> {
  const { token, jti, exp } = signSessionToken({
    userId: user.userId,
    fullName: user.fullName,
    phone: user.phone,
    email: user.email,
    role: user.role,
    tokenVersion: user.tokenVersion ?? 1,
  });

  if (user.role === 'SUPER_ADMIN' || user.role === 'DISTRICT_ADMIN') {
    await db.saveAdminSession(user.userId, jti, exp, user.ipAddress, user.userAgent);
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });

  return { jti, exp };
}

export async function clearSessionCookie(): Promise<void> {
  const session = await getSessionUser();
  if (session?.jti) {
    try {
      await db.revokeSessionJti(session.jti);
    } catch {
      // Ignore cleanup errors during logout
    }
  }
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export function isAdminRole(role: string | undefined | null): role is 'SUPER_ADMIN' | 'DISTRICT_ADMIN' {
  return role === 'SUPER_ADMIN' || role === 'DISTRICT_ADMIN';
}

export function isSuperAdmin(user: UserAccount | SessionPayload | null | undefined): boolean {
  return user?.role === 'SUPER_ADMIN';
}

export function getEffectivePermissions(user: UserAccount): AdminPermissions {
  if (user.role === 'SUPER_ADMIN') return { ...SUPER_ADMIN_PERMISSIONS };
  return (
    user.permissions || {
      canCreateEvents: false,
      canEditEvents: false,
      canPublishDirectly: false,
      canModifyTicketPrices: false,
      canApproveRegistrations: false,
      canCancelEvents: false,
      canSendBulkNotifications: false,
      canExportParticipants: false,
      canManageAds: false,
      canManageMedia: false,
      canScanTickets: false,
      canSubmitRefunds: false,
      canViewReports: false,
    }
  );
}

export function hasAdminPermission(user: UserAccount, perm: keyof AdminPermissions): boolean {
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role !== 'DISTRICT_ADMIN') return false;
  return Boolean(getEffectivePermissions(user)[perm]);
}

export function canAccessDistrict(user: UserAccount, districtId: string | null | undefined): boolean {
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role !== 'DISTRICT_ADMIN' || !districtId) return false;
  return Boolean(user.districtIds?.includes(districtId));
}

export function canAccessEvent(user: UserAccount, event: Pick<ThezarEvent, 'id' | 'districtId' | 'districtIds'>): boolean {
  if (user.role === 'SUPER_ADMIN') return true;
  if (user.role !== 'DISTRICT_ADMIN') return false;
  if (user.eventIds?.includes(event.id)) return true;
  if (event.districtId && user.districtIds?.includes(event.districtId)) return true;
  if (event.districtIds?.some((dId) => user.districtIds?.includes(dId))) return true;
  return false;
}

export function handleApiError(err: unknown, fallbackMessage = 'Internal server error') {
  if (err instanceof DatabaseConfigurationError) {
    return NextResponse.json(
      { success: false, code: 'DATABASE_NOT_CONFIGURED', error: err.message },
      { status: 503 }
    );
  }
  console.error('[API Error]', err);
  return NextResponse.json(
    {
      success: false,
      error: err instanceof Error ? err.message : fallbackMessage,
    },
    { status: 500 }
  );
}
