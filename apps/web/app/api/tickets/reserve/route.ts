import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthenticatedContext, handleApiError } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

const reserveSchema = z.object({
  eventId: z.string().min(1),
  registrationId: z.string().optional().nullable(),
  items: z
    .array(
      z.object({
        ticketTypeId: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
      })
    )
    .min(1),
  discountCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = reserveSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid reservation request' },
        { status: 400 }
      );
    }

    const event = await db.getEventById(parsed.data.eventId);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    const res = await dbCommerce.createTicketOrderWithReservation({
      eventId: event.id,
      registrationId: parsed.data.registrationId || null,
      userId: ctx.user.id,
      items: parsed.data.items,
      discountCode: parsed.data.discountCode,
    });

    if (!res.reserved) {
      return NextResponse.json({ success: false, error: res.error }, { status: 409 });
    }

    // If free order (0 paise), issue tickets immediately when event doesn't require approval
    if (res.order.totalPaise === 0 && !event.requiresApproval) {
      const issued = await dbCommerce.issueTicketsForOrderOrRegistration({
        eventId: event.id,
        ticketOrder: res.order,
        userId: ctx.user.id,
        attendeeName: ctx.user.fullName,
        attendeePhone: ctx.user.phone,
        attendeeEmail: ctx.user.email,
      });
      return NextResponse.json({
        success: true,
        order: { ...res.order, status: 'PAID' },
        tickets: issued.tickets,
      });
    }

    return NextResponse.json({ success: true, order: res.order });
  } catch (err) {
    return handleApiError(err, 'Failed to reserve tickets');
  }
}
