import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { getAuthenticatedContext, handleApiError } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';
import type { PaymentOrder } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const { registrationId, ticketOrderId } = body as {
      registrationId?: string;
      ticketOrderId?: string;
    };

    let registration = registrationId
      ? await dbCommerce.getRegistrationById(registrationId)
      : null;

    if (!registration && !ticketOrderId) {
      const myRegs = await dbCommerce.listRegistrations({ userId: ctx.user.id });
      registration =
        myRegs.find((r) => r.status === 'PENDING_PAYMENT' || r.paymentStatus === 'PENDING') ||
        myRegs[0] ||
        null;
    }

    if (!registration || registration.userId !== ctx.user.id) {
      return NextResponse.json({ success: false, error: 'Registration record not found' }, { status: 404 });
    }

    if (registration.paymentStatus === 'PAID' && registration.status === 'CONFIRMED') {
      return NextResponse.json(
        { success: false, error: 'Registration fee is already paid and confirmed.' },
        { status: 409 }
      );
    }

    const event = await db.getEventById(registration.eventId);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Associated event not found' }, { status: 404 });
    }

    // Server-side authoritative fee calculation (never trust client amount)
    const amountPaise = registration.totalPaise ?? registration.feePaise;
    const currency = registration.currency || event.currency || 'INR';

    if (amountPaise <= 0) {
      return NextResponse.json(
        { success: false, error: 'This registration has zero payable balance.' },
        { status: 400 }
      );
    }

    const receiptNumber = `RCPT-${registration.registrationCode}-${Date.now().toString().slice(-6)}`;
    const rzpKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;
    const hasRazorpayCreds = Boolean(rzpKeyId && rzpKeySecret);

    let gatewayOrderId = `order_test_${crypto.randomBytes(8).toString('hex')}`;
    let isTestMode = true;

    if (hasRazorpayCreds) {
      const authHeader = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${authHeader}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency,
          receipt: receiptNumber,
          notes: {
            registration_id: registration.id,
            registration_code: registration.registrationCode,
            event_id: event.id,
            event_name: event.name,
            ticket_order_id: ticketOrderId || '',
          },
        }),
      });

      if (!rzpRes.ok) {
        const errBody = await rzpRes.text();
        console.error('[Razorpay Create Order] error:', errBody);
        return NextResponse.json(
          { success: false, error: 'Unable to initialize payment gateway order. Please try again.' },
          { status: 502 }
        );
      }

      const rzpData = (await rzpRes.json()) as { id: string };
      gatewayOrderId = rzpData.id;
      isTestMode = rzpKeyId!.startsWith('rzp_test_');
    } else if (process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        {
          success: false,
          code: 'PAYMENT_GATEWAY_UNCONFIGURED',
          error: 'Razorpay payment gateway credentials are not configured for production.',
        },
        { status: 503 }
      );
    }

    const now = new Date().toISOString();
    const order: PaymentOrder = {
      id: crypto.randomUUID(),
      registrationId: registration.id,
      ticketOrderId: ticketOrderId || null,
      eventId: event.id,
      districtId: registration.districtId || event.districtId || null,
      userId: ctx.user.id,
      gateway: 'RAZORPAY',
      gatewayOrderId,
      amountPaise,
      currency,
      receiptNumber,
      status: 'CREATED',
      isTestMode,
      createdAt: now,
      updatedAt: now,
    };

    await dbCommerce.createPaymentOrder(order);
    await dbCommerce.updateRegistrationStatus(registration.id, {
      paymentStatus: 'PENDING',
      status: 'PENDING_PAYMENT',
    });

    return NextResponse.json({
      success: true,
      event: {
        id: event.id,
        name: event.name,
        slug: event.slug,
      },
      order: {
        id: order.id,
        gatewayOrderId: order.gatewayOrderId,
        amountPaise: order.amountPaise,
        currency: order.currency,
        receiptNumber: order.receiptNumber,
        isTestMode: order.isTestMode,
        gatewayConfigured: hasRazorpayCreds,
        keyId: hasRazorpayCreds ? rzpKeyId : null,
      },
      prefill: {
        name: registration.fullName,
        email: registration.email,
        contact: `+91${registration.phone}`,
      },
    });
  } catch (err) {
    return handleApiError(err, 'Order creation failed');
  }
}
