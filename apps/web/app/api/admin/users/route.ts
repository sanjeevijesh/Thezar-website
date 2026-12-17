import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getAuthenticatedContext,
  handleApiError,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';

const createAdminSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  phone: z.string().optional(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['SUPER_ADMIN', 'DISTRICT_ADMIN']).default('DISTRICT_ADMIN'),
  districtIds: z.array(z.string()).default([]),
  eventIds: z.array(z.string()).default([]),
  permissions: z.record(z.boolean()).optional(),
});

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const admins = await db.listAdmins();
    const safeAdmins = admins.map(({ passwordHash: _p, mfaSecret: _m, ...rest }) => rest);
    return NextResponse.json({ success: true, admins: safeAdmins });
  } catch (err) {
    return handleApiError(err, 'Failed to load administrators');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = createAdminSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid admin details' },
        { status: 400 }
      );
    }

    const created = await db.createOrBootstrapAdmin({
      ...parsed.data,
      createdBy: ctx.user.id,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'ADMIN_ACCOUNT_CREATED',
      entityType: 'USER',
      entityId: created.id,
      details: {
        email: created.email,
        role: created.role,
        districtIds: created.districtIds,
      },
    });

    const { passwordHash: _p, mfaSecret: _m, ...safe } = created;
    return NextResponse.json({ success: true, admin: safe }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create administrator');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { userId, isActive, districtIds, eventIds, permissions, revokeSessions, password } = body;
    if (!userId) {
      return NextResponse.json({ success: false, error: 'userId is required' }, { status: 400 });
    }

    const prev = await db.getUserById(userId);
    const updated = await db.updateAdminGovernance(
      userId,
      { isActive, districtIds, eventIds, permissions, revokeSessions, password },
      ctx.user.id
    );

    if (!updated) {
      return NextResponse.json({ success: false, error: 'Administrator not found' }, { status: 404 });
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: revokeSessions ? 'ADMIN_SESSION_REVOKED' : 'ADMIN_GOVERNANCE_UPDATED',
      entityType: 'USER',
      entityId: userId,
      previousValues: prev
        ? { isActive: prev.isActive, districtIds: prev.districtIds, permissions: prev.permissions }
        : null,
      updatedValues: { isActive: updated.isActive, districtIds: updated.districtIds, permissions: updated.permissions },
      details: { targetEmail: updated.email, revokeSessions: Boolean(revokeSessions) },
    });

    const { passwordHash: _p, mfaSecret: _m, ...safe } = updated;
    return NextResponse.json({ success: true, admin: safe });
  } catch (err) {
    return handleApiError(err, 'Failed to update administrator');
  }
}
