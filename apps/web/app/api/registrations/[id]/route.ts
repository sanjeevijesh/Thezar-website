import { NextRequest, NextResponse } from 'next/server';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    if (!hasAdminPermission(ctx.user, 'canApproveRegistrations')) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to approve or reject registrations.' },
        { status: 403 }
      );
    }

    const { id } = await context.params;
    const reg = await dbCommerce.getRegistrationById(id);
    if (!reg) {
      return NextResponse.json({ success: false, error: 'Registration not found' }, { status: 404 });
    }

    const event = await db.getEventById(reg.eventId);
    if (!event || !canAccessEvent(ctx.user, event)) {
      return NextResponse.json({ success: false, error: 'Forbidden for this district/event' }, { status: 403 });
    }

    const body = await req.json();
    const { action, eligibilityStatus, rejectionReason } = body;

    let patch: any = {};
    if (action === 'APPROVE') {
      patch = {
        status: reg.feePaise === 0 || reg.paymentStatus === 'PAID' ? 'CONFIRMED' : 'PENDING_PAYMENT',
        eligibilityStatus: 'APPROVED',
        approvedBy: ctx.user.id,
        approvedAt: new Date().toISOString(),
      };
    } else if (action === 'REJECT') {
      patch = {
        status: 'REJECTED',
        eligibilityStatus: 'FLAGGED',
        rejectionReason: rejectionReason || 'Rejected by event administration',
      };
    } else if (eligibilityStatus) {
      patch = { eligibilityStatus };
    }

    const updated = await dbCommerce.updateRegistrationStatus(reg.id, patch);
    if (updated && updated.status === 'CONFIRMED') {
      await dbCommerce.issueTicketsForOrderOrRegistration({
        eventId: updated.eventId,
        registration: updated,
        userId: updated.userId,
        attendeeName: updated.fullName,
        attendeePhone: updated.phone,
        attendeeEmail: updated.email,
      });
      await db.createNotification({
        userId: updated.userId,
        eventId: updated.eventId,
        districtId: updated.districtId || null,
        title: `Registration Approved — ${event.name}`,
        message: `Your registration (${updated.registrationCode}) has been approved!`,
      });
    } else if (updated && updated.status === 'REJECTED') {
      await db.createNotification({
        userId: updated.userId,
        eventId: updated.eventId,
        districtId: updated.districtId || null,
        title: `Registration Update — ${event.name}`,
        message: `Your registration (${updated.registrationCode}) was not approved. Reason: ${updated.rejectionReason || 'Contact support.'}`,
      });
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: action ? `REGISTRATION_${action}` : 'REGISTRATION_ELIGIBILITY_UPDATED',
      entityType: 'REGISTRATION',
      entityId: reg.id,
      eventId: reg.eventId,
      districtId: reg.districtId || null,
      details: patch,
    });

    return NextResponse.json({ success: true, registration: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update registration');
  }
}
