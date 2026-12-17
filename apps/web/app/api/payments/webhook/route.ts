import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { verifyRazorpayWebhookSignature } from '@/lib/server/crypto';
import { handleApiError } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;

    if (!webhookSecret) {
      return NextResponse.json(
        { success: false, error: 'Webhook secret not configured' },
        { status: 503 }
      );
    }

    if (!signature || !verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret)) {
      return NextResponse.json(
        { success: false, error: 'Invalid webhook signature' },
        { status: 400 }
      );
    }

    const payload = JSON.parse(rawBody) as {
      event?: string;
      payload?: {
        payment?: {
          entity?: {
            id: string;
            order_id: string;
            amount: number;
            currency?: string;
            method?: string;
            error_description?: string;
          };
        };
      };
    };

    const eventType = payload.event || 'unknown';
    const paymentEntity = payload.payload?.payment?.entity;
    const webhookEventId =
      req.headers.get('x-razorpay-event-id') ||
      `${eventType}:${paymentEntity?.id || crypto.createHash('sha256').update(rawBody).digest('hex')}`;

    if (!paymentEntity?.order_id) {
      return NextResponse.json({ received: true });
    }

    const isNew = await dbCommerce.recordWebhookEventIfNew(
      webhookEventId,
      eventType,
      paymentEntity.order_id,
      paymentEntity.id,
      payload
    );
    if (!isNew) {
      return NextResponse.json({ received: true, deduplicated: true });
    }

    const order = await dbCommerce.getPaymentOrderByGatewayId(paymentEntity.order_id);
    if (!order) {
      return NextResponse.json({ received: true, note: 'Order not found locally' });
    }

    const reg = order.registrationId
      ? await dbCommerce.getRegistrationById(order.registrationId)
      : null;

    const now = new Date().toISOString();

    if (eventType === 'payment.captured') {
      // Verify exact integer paise amount & currency before confirming
      if (
        paymentEntity.amount !== order.amountPaise ||
        (paymentEntity.currency && paymentEntity.currency !== order.currency)
      ) {
        await db.logAudit({
          actorId: null,
          actorRole: 'SYSTEM_WEBHOOK',
          action: 'WEBHOOK_AMOUNT_MISMATCH',
          entityType: 'PAYMENT_ORDER',
          entityId: order.id,
          eventId: order.eventId || null,
          details: { expected: order.amountPaise, received: paymentEntity.amount },
        });
        return NextResponse.json({ received: true, status: 'AMOUNT_MISMATCH' });
      }

      const existingPayments = await dbCommerce.listPayments({ userId: order.userId });
      if (existingPayments.some((p) => p.gatewayPaymentId === paymentEntity.id && p.status === 'CAPTURED')) {
        return NextResponse.json({ received: true, deduplicated: true });
      }

      await dbCommerce.recordPaymentTransaction({
        id: crypto.randomUUID(),
        paymentOrderId: order.id,
        registrationId: reg?.id || null,
        ticketOrderId: order.ticketOrderId || null,
        eventId: order.eventId || null,
        districtId: order.districtId || null,
        registrationCode: reg?.registrationCode || order.receiptNumber,
        userId: order.userId,
        participantName: reg?.fullName || 'Participant',
        gateway: 'RAZORPAY',
        gatewayOrderId: order.gatewayOrderId,
        gatewayPaymentId: paymentEntity.id,
        amountPaise: paymentEntity.amount,
        currency: order.currency,
        method: paymentEntity.method || 'razorpay',
        status: 'CAPTURED',
        verifiedVia: 'WEBHOOK',
        paidAt: now,
        createdAt: now,
      });

      if (reg) {
        const event = order.eventId ? await db.getEventById(order.eventId) : null;
        const updatedReg = await dbCommerce.updateRegistrationStatus(reg.id, {
          paymentStatus: 'PAID',
          status: event?.requiresApproval ? 'PENDING_APPROVAL' : 'CONFIRMED',
        });
        if (updatedReg && !event?.requiresApproval) {
          await dbCommerce.issueTicketsForOrderOrRegistration({
            eventId: updatedReg.eventId,
            registration: updatedReg,
            userId: updatedReg.userId,
            attendeeName: updatedReg.fullName,
            attendeePhone: updatedReg.phone,
            attendeeEmail: updatedReg.email,
          });
        }
      }
    } else if (eventType === 'payment.failed') {
      if (reg && reg.paymentStatus !== 'PAID') {
        await dbCommerce.updateRegistrationStatus(reg.id, { paymentStatus: 'FAILED' });
      }
      await dbCommerce.recordPaymentTransaction({
        id: crypto.randomUUID(),
        paymentOrderId: order.id,
        registrationId: reg?.id || null,
        ticketOrderId: order.ticketOrderId || null,
        eventId: order.eventId || null,
        districtId: order.districtId || null,
        registrationCode: reg?.registrationCode || order.receiptNumber,
        userId: order.userId,
        participantName: reg?.fullName || 'Participant',
        gateway: 'RAZORPAY',
        gatewayOrderId: order.gatewayOrderId,
        gatewayPaymentId: paymentEntity.id,
        amountPaise: order.amountPaise,
        currency: order.currency,
        method: paymentEntity.method || 'razorpay',
        status: 'FAILED',
        verifiedVia: 'WEBHOOK',
        failureReason: paymentEntity.error_description || 'Payment failed',
        createdAt: now,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return handleApiError(err, 'Webhook processing error');
  }
}
