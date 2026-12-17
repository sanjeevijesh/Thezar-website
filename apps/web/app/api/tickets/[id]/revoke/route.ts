import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canApproveRegistrations')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const { id } = await context.params;
    const body = await req.json();
    const reason = body.reason || 'Revoked by event administration';
    await dbCommerce.revokeTicket(id, reason);

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'TICKET_REVOKED',
      entityType: 'TICKET',
      entityId: id,
      details: { reason },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to revoke ticket');
  }
}
