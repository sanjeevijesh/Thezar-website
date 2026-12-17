import { NextRequest, NextResponse } from 'next/server';
import {
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';
import { isSupabaseConfigured, updateDevStore } from '@/lib/server/store';
import { getSupabaseAdminClient } from '@/lib/server/supabase-db';

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }
    const [notifications, templates] = await Promise.all([
      db.listUserNotifications(ctx.user.id),
      isAdminRole(ctx.user.role) ? db.listNotificationTemplates() : Promise.resolve([]),
    ]);
    return NextResponse.json({ success: true, notifications, templates });
  } catch (err) {
    return handleApiError(err, 'Failed to load notifications');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await req.json();
    const notificationId = body.id;
    if (!isSupabaseConfigured()) {
      updateDevStore((d) => {
        for (const n of d.notifications) {
          if (n.userId === ctx.user.id && (!notificationId || n.id === notificationId)) {
            n.isRead = true;
          }
        }
      });
    } else {
      const client = getSupabaseAdminClient();
      let q = client.from('notifications').update({ is_read: true }).eq('user_id', ctx.user.id);
      if (notificationId) q = q.eq('id', notificationId);
      await q;
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to mark notifications read');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canSendBulkNotifications')) {
      return NextResponse.json(
        { success: false, error: 'Bulk notification permission required' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { eventId, districtId, title, message, channel = 'IN_APP' } = body;
    if (!title || !message) {
      return NextResponse.json({ success: false, error: 'title and message are required' }, { status: 400 });
    }

    const registrations = await dbCommerce.listRegistrations({
      eventId: eventId || undefined,
      districtId: districtId || undefined,
    });
    const uniqueUserIds = Array.from(new Set(registrations.map((r) => r.userId)));

    for (const uid of uniqueUserIds) {
      await db.createNotification({
        userId: uid,
        eventId: eventId || null,
        districtId: districtId || null,
        title,
        message,
        channel,
        category: 'ANNOUNCEMENT',
      });
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'BULK_NOTIFICATION_DISPATCHED',
      entityType: 'NOTIFICATION',
      eventId: eventId || null,
      districtId: districtId || null,
      details: { recipientCount: uniqueUserIds.length, channel, title },
    });

    return NextResponse.json({ success: true, dispatchedCount: uniqueUserIds.length });
  } catch (err) {
    return handleApiError(err, 'Failed to dispatch notifications');
  }
}
