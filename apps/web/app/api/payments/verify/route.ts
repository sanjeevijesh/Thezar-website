import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAuthenticatedContext, handleApiError } from '@/lib/server/auth';
import { verifyRazorpayPaymentSignature } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';
import type { PaymentTransaction } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      outcome,
    } = body as {
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      outcome?: string;
    };

    if (!razorpay_order_id) {
      return NextResponse.json({ success: false, error: 'Order ID is required' }, { status: 400 });
    }

    const order = await dbCommerce.getPaymentOrderByGatewayId(razorpay_order_id);
    if (!order || order.userId !== ctx.user.id) {
      return NextResponse.json({ success: false, error: 'Payment order not found' }, { status: 404 });
    }

    const reg = order.registrationId
      ? await dbCommerce.getRegistrationById(order.registrationId)
      : null;

    if (outcome === 'FAILED' || outcome === 'CANCELLED') {
      const now = new Date().toISOString();
      if (reg && reg.paymentStatus !== 'PAID') {
        await dbCommerce.updateRegistrationStatus(reg.id, {
          paymentStatus: outcome,
        });
      }
      await dbCommerce.recordPaymentTransaction({
        id: crypto.randomUUID(),
        paymentOrderId: order.id,
        registrationId: reg?.id || null,
        ticketOrderId: order.ticketOrderId || null,
        eventId: order.eventId || null,
        districtId: order.districtId || null,
        registrationCode: reg?.registrationCode || order.receiptNumber,
        userId: ctx.user.id,
        participantName: reg?.fullName || ctx.user.fullName,
        gateway: 'RAZORPAY',
        gatewayOrderId: order.gatewayOrderId,
        gatewayPaymentId: razorpay_payment_id || null,
        amountPaise: order.amountPaise,
        currency: order.currency,
        status: outcome,
        verifiedVia: 'SIGNATURE',
        failureReason:
          outcome === 'CANCELLED' ? 'Payment cancelled by user' : 'Payment failed at gateway',
        createdAt: now,
      });

      return NextResponse.json({
        success: false,
        status: outcome,
        message:
          outcome === 'CANCELLED'
            ? 'Your payment was cancelled. You can resume your registration from your dashboard.'
            : 'Your payment could not be completed. Please check your payment status before trying again.',
      });
    }

    // Idempotency check
    const existingPayments = await dbCommerce.listPayments({ userId: ctx.user.id });
    const existingCaptured = existingPayments.find(
      (p) => p.gatewayOrderId === razorpay_order_id && p.status === 'CAPTURED'
    );
    if (existingCaptured) {
      const tickets = await dbCommerce.listTicketsForUser(ctx.user.id);
      const regTickets = tickets.filter((t) => t.registrationId === reg?.id);
      return NextResponse.json({
        success: true,
        status: 'PAID',
        payment: existingCaptured,
        registration: reg,
        tickets: regTickets,
        pass: regTickets[0] || null,
      });
    }

    const rzpSecret = process.env.RAZORPAY_KEY_SECRET;
    let verified = false;
    if (rzpSecret && razorpay_payment_id && razorpay_signature) {
      verified = verifyRazorpayPaymentSignature(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        rzpSecret
      );
    } else if (order.isTestMode && outcome === 'TEST_SUCCESS' && process.env.NODE_ENV !== 'production') {
      verified = true;
    }

    if (!verified) {
      return NextResponse.json(
        {
          success: false,
          status: 'FAILED',
          error: 'Payment signature verification failed. Do not retry without checking payment status.',
        },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const paymentId = razorpay_payment_id || `pay_test_${crypto.randomBytes(6).toString('hex')}`;
    const event = order.eventId ? await db.getEventById(order.eventId) : null;

    const tx: PaymentTransaction = {
      id: crypto.randomUUID(),
      paymentOrderId: order.id,
      registrationId: reg?.id || null,
      ticketOrderId: order.ticketOrderId || null,
      eventId: order.eventId || null,
      districtId: order.districtId || null,
      registrationCode: reg?.registrationCode || order.receiptNumber,
      userId: ctx.user.id,
      participantName: reg?.fullName || ctx.user.fullName,
      gateway: 'RAZORPAY',
      gatewayOrderId: order.gatewayOrderId,
      gatewayPaymentId: paymentId,
      amountPaise: order.amountPaise,
      currency: order.currency,
      method: order.isTestMode ? 'test_upi' : 'razorpay',
      status: 'CAPTURED',
      verifiedVia: 'SIGNATURE',
      paidAt: now,
      createdAt: now,
    };

    await dbCommerce.recordPaymentTransaction(tx);

    let updatedReg = reg;
    if (reg) {
      updatedReg = await dbCommerce.updateRegistrationStatus(reg.id, {
        paymentStatus: 'PAID',
        status: event?.requiresApproval ? 'PENDING_APPROVAL' : 'CONFIRMED',
      });
    }

    let issuedTickets: any[] = [];
    let legacyPass = null;
    if (!event?.requiresApproval && updatedReg) {
      const issued = await dbCommerce.issueTicketsForOrderOrRegistration({
        eventId: updatedReg.eventId,
        registration: updatedReg,
        userId: ctx.user.id,
        attendeeName: updatedReg.fullName,
        attendeePhone: updatedReg.phone,
        attendeeEmail: updatedReg.email,
      });
      issuedTickets = issued.tickets;
      legacyPass = issued.legacyPass;
    }

    await db.createNotification({
      userId: ctx.user.id,
      eventId: order.eventId || null,
      districtId: order.districtId || null,
      title: `Payment Received — ${event?.name || 'THEZAR Event'}`,
      message: `Payment of ₹${(order.amountPaise / 100).toFixed(2)} verified for ${reg?.registrationCode || order.receiptNumber}.`,
    });

    return NextResponse.json({
      success: true,
      status: 'PAID',
      isTestMode: order.isTestMode,
      message: `Payment received! ₹${(order.amountPaise / 100).toFixed(2)} verified successfully.`,
      payment: tx,
      registration: updatedReg,
      tickets: issuedTickets,
      pass: legacyPass || issuedTickets[0] || null,
    });
  } catch (err) {
    return handleApiError(err, 'Payment verification error');
  }
}
