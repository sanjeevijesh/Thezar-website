import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

const ticketTypeSchema = z.object({
  id: z.string().optional(),
  eventId: z.string().min(1),
  name: z.string().min(2).max(150),
  tamilName: z.string().max(150).optional().nullable(),
  description: z.string().max(500).optional().nullable(),
  pricePaise: z.number().int().min(0, 'Price must be non-negative integer paise'),
  totalQuantity: z.number().int().min(1),
  minPerOrder: z.number().int().min(1).default(1),
  maxPerOrder: z.number().int().min(1).default(5),
  eligibility: z.string().max(300).optional().nullable(),
  isRefundable: z.boolean().default(false),
  cancellationPolicy: z.string().max(500).optional().nullable(),
  isActive: z.boolean().default(true),
  salesOpenAt: z.string().optional().nullable(),
  salesCloseAt: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  try {
    const eventId = req.nextUrl.searchParams.get('eventId');
    if (!eventId) {
      return NextResponse.json({ success: false, error: 'eventId is required' }, { status: 400 });
    }
    const includeInactive = req.nextUrl.searchParams.get('includeInactive') === 'true';
    const ticketTypes = await dbCommerce.listTicketTypes(eventId, includeInactive);
    return NextResponse.json({ success: true, ticketTypes });
  } catch (err) {
    return handleApiError(err, 'Failed to load ticket types');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    if (!hasAdminPermission(ctx.user, 'canModifyTicketPrices')) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to configure ticket pricing.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = ticketTypeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid ticket configuration' },
        { status: 400 }
      );
    }

    const event = await db.getEventById(parsed.data.eventId);
    if (!event || !canAccessEvent(ctx.user, event)) {
      return NextResponse.json({ success: false, error: 'Forbidden for this event' }, { status: 403 });
    }

    const saved = await dbCommerce.upsertTicketType(parsed.data);

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: parsed.data.id ? 'TICKET_TYPE_UPDATED' : 'TICKET_TYPE_CREATED',
      entityType: 'TICKET_TYPE',
      entityId: saved.id,
      eventId: event.id,
      districtId: event.districtId || null,
      details: { name: saved.name, pricePaise: saved.pricePaise, totalQuantity: saved.totalQuantity },
    });

    return NextResponse.json({ success: true, ticketType: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to save ticket type');
  }
}
