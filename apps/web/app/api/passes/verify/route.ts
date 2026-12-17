import { NextRequest, NextResponse } from 'next/server';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canScanTickets')) {
      return NextResponse.json(
        { success: false, status: 'ACCESS_DENIED', message: 'Access Denied: Authorized event staff required.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const {
      eventId,
      passToken,
      registrationCode,
      ticketCode,
      checkIn = true,
      entryLocation,
      isManualOverride = false,
      overrideReason,
    } = body as {
      eventId?: string;
      passToken?: string;
      registrationCode?: string;
      ticketCode?: string;
      checkIn?: boolean;
      entryLocation?: string;
      isManualOverride?: boolean;
      overrideReason?: string;
    };

    if (!eventId) {
      return NextResponse.json(
        { success: false, status: 'EVENT_REQUIRED', message: 'Please select an event before scanning tickets.' },
        { status: 400 }
      );
    }

    const event = await db.getEventById(eventId);
    if (!event || !canAccessEvent(ctx.user, event)) {
      return NextResponse.json(
        { success: false, status: 'ACCESS_DENIED', message: 'Access Denied: You are not authorized to scan tickets for this event.' },
        { status: 403 }
      );
    }

    if (isManualOverride && !isSuperAdmin(ctx.user) && !overrideReason?.trim()) {
      return NextResponse.json(
        { success: false, status: 'OVERRIDE_REASON_REQUIRED', message: 'Manual attendance overrides require a documented reason.' },
        { status: 400 }
      );
    }

    if (!passToken && !registrationCode && !ticketCode) {
      return NextResponse.json(
        { success: false, status: 'INVALID_TICKET', message: 'Provide QR pass token, Ticket Code, or Registration ID.' },
        { status: 400 }
      );
    }

    const result = await dbCommerce.verifyAndCheckIn({
      eventId,
      passToken,
      registrationCode,
      ticketCode,
      checkIn,
      actorId: ctx.user.id,
      entryLocation,
      isManualOverride,
      overrideReason,
    });

    if (result.success || isManualOverride) {
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: isManualOverride ? 'MANUAL_ATTENDANCE_OVERRIDE' : 'PARTICIPANT_CHECK_IN',
        entityType: 'ATTENDANCE',
        entityId: result.registration?.registrationCode || ticketCode || registrationCode || null,
        eventId: event.id,
        districtId: event.districtId || null,
        details: {
          status: result.status,
          entryLocation: entryLocation || 'Main Gate',
          isManualOverride,
          overrideReason: overrideReason || null,
        },
      });
    }

    return NextResponse.json(result);
  } catch (err) {
    return handleApiError(err, 'Ticket verification failed');
  }
}
