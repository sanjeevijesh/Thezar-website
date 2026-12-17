import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const allRefunds = await dbCommerce.listRefunds();
    if (isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: true, refunds: allRefunds });
    }
    if (isAdminRole(ctx.user.role)) {
      const scoped = allRefunds.filter(
        (r) => !r.districtId || ctx.user.districtIds?.includes(r.districtId)
      );
      return NextResponse.json({ success: true, refunds: scoped });
    }
    // Participant sees own refunds
    const myRegs = await dbCommerce.listRegistrations({ userId: ctx.user.id });
    const myRegIds = new Set(myRegs.map((r) => r.id));
    return NextResponse.json({
      success: true,
      refunds: allRefunds.filter((r) => r.registrationId && myRegIds.has(r.registrationId)),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load refunds');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const { paymentId, registrationId, amountPaise, refundType = 'FULL', reason } = body;
    if (!paymentId || !reason) {
      return NextResponse.json({ success: false, error: 'paymentId and reason are required' }, { status: 400 });
    }

    const payments = await dbCommerce.listPayments();
    const payment = payments.find((p) => p.id === paymentId);
    if (!payment || payment.status !== 'CAPTURED') {
      return NextResponse.json(
        { success: false, error: 'Only captured payments are eligible for refunds.' },
        { status: 400 }
      );
    }

    const isParticipantOwner = payment.userId === ctx.user.id;
    const isAuthorizedDistrictAdmin =
      isAdminRole(ctx.user.role) && hasAdminPermission(ctx.user, 'canSubmitRefunds');

    if (!isSuperAdmin(ctx.user) && !isAuthorizedDistrictAdmin && !isParticipantOwner) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const reqAmount = Number(amountPaise || payment.amountPaise);
    if (!Number.isInteger(reqAmount) || reqAmount <= 0 || reqAmount > payment.amountPaise) {
      return NextResponse.json({ success: false, error: 'Invalid refund amount' }, { status: 400 });
    }

    const rec = await dbCommerce.createRefundRecord({
      paymentId: payment.id,
      registrationId: registrationId || payment.registrationId || null,
      ticketOrderId: payment.ticketOrderId || null,
      eventId: payment.eventId || null,
      districtId: payment.districtId || null,
      amountPaise: reqAmount,
      refundType,
      reason,
      status: isSuperAdmin(ctx.user) && body.executeNow ? 'INITIATED' : 'REQUESTED',
      requestedBy: ctx.user.id,
      approvedBy: isSuperAdmin(ctx.user) && body.executeNow ? ctx.user.id : null,
      notes: body.notes || null,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: isSuperAdmin(ctx.user) && body.executeNow ? 'REFUND_INITIATED' : 'REFUND_REQUESTED',
      entityType: 'REFUND',
      entityId: rec.id,
      eventId: payment.eventId || null,
      districtId: payment.districtId || null,
      details: { amountPaise: reqAmount, refundType, reason },
    });

    return NextResponse.json({ success: true, refund: rec }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to submit refund');
  }
}
