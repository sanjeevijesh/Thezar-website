import { NextResponse } from 'next/server';
import { getAuthenticatedContext, handleApiError } from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const [registrations, tickets, payments, certificates, favouriteIds, notifications, events] =
      await Promise.all([
        dbCommerce.listRegistrations({ userId: ctx.user.id }),
        dbCommerce.listTicketsForUser(ctx.user.id),
        dbCommerce.listPayments({ userId: ctx.user.id }),
        dbCommerce.listCertificatesForUser(ctx.user.id),
        db.listUserFavourites(ctx.user.id),
        db.listUserNotifications(ctx.user.id),
        db.listEvents({ includeUnpublished: false }),
      ]);

    return NextResponse.json({
      success: true,
      registrations,
      tickets,
      payments,
      certificates,
      favouriteIds,
      notifications,
      events,
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load participant portal data');
  }
}
