import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const districtId = req.nextUrl.searchParams.get('districtId') || undefined;
    const eventId = req.nextUrl.searchParams.get('eventId') || undefined;
    const action = req.nextUrl.searchParams.get('action') || undefined;

    if (!isSuperAdmin(ctx.user)) {
      const allowedDistricts = ctx.user.districtIds || [];
      if (districtId && !allowedDistricts.includes(districtId)) {
        return NextResponse.json({ success: false, error: 'Forbidden district scope' }, { status: 403 });
      }
      const logs = await db.listAuditLogs({
        districtId: districtId || allowedDistricts[0],
        eventId,
        action,
        limit: 150,
      });
      return NextResponse.json({ success: true, auditLogs: logs });
    }

    const logs = await db.listAuditLogs({ districtId, eventId, action, limit: 250 });
    return NextResponse.json({ success: true, auditLogs: logs });
  } catch (err) {
    return handleApiError(err, 'Failed to load audit logs');
  }
}
