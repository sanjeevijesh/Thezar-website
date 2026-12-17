import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  canAccessDistrict,
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope');
    const districtId = req.nextUrl.searchParams.get('districtId') || undefined;
    const categoryId = req.nextUrl.searchParams.get('categoryId') || undefined;

    let includeUnpublished = false;
    let adminUser = null;
    if (scope === 'admin') {
      const ctx = await getAuthenticatedContext();
      if (!ctx || !isAdminRole(ctx.user.role)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
      }
      includeUnpublished = true;
      adminUser = ctx.user;
    }

    let events = await db.listEvents({ includeUnpublished, districtId, categoryId });
    if (adminUser && !isSuperAdmin(adminUser)) {
      events = events.filter((e) => canAccessEvent(adminUser, e));
    }

    const featuredEvents = events.filter((e) => e.isFeatured && e.visibility === 'PUBLIC' && !e.isArchived);
    const featuredEvent = featuredEvents[0] || events[0] || null;
    const [categories, schedules, announcements, gallery, platformCategories, districts] =
      await Promise.all([
        db.listEventCategories(featuredEvent?.id, includeUnpublished),
        db.listSchedules(featuredEvent?.id),
        db.listAnnouncements(!includeUnpublished),
        db.listGallery(!includeUnpublished),
        db.listPlatformCategories(),
        db.listDistricts(),
      ]);

    return NextResponse.json({
      success: true,
      featuredEvent,
      featuredEvents,
      events,
      categories,
      schedules,
      announcements,
      gallery,
      platformCategories,
      districts,
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load events');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    if (!hasAdminPermission(ctx.user, 'canCreateEvents')) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to create events.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    if (!isSuperAdmin(ctx.user) && body.districtId && !canAccessDistrict(ctx.user, body.districtId)) {
      return NextResponse.json(
        { success: false, error: 'You cannot create events in an unassigned district.' },
        { status: 403 }
      );
    }

    // Duplicate event workflow (copies config & content only — never registrations/payments/tickets)
    if (body.action === 'DUPLICATE' && body.sourceEventId) {
      const source = await db.getEventById(body.sourceEventId);
      if (!source || !canAccessEvent(ctx.user, source)) {
        return NextResponse.json({ success: false, error: 'Source event not found or unauthorized' }, { status: 404 });
      }
      const suffix = crypto.randomBytes(2).toString('hex').toUpperCase();
      const duplicated = await db.upsertEvent({
        ...source,
        id: undefined,
        name: `${source.name} (Copy)`,
        slug: `${source.slug}-${suffix.toLowerCase()}`,
        code: `${source.code.slice(0, 4)}${suffix.slice(0, 2)}`,
        lifecycleStatus: 'DRAFT',
        isFeatured: false,
        publishedAt: null,
        approvedBy: null,
        approvedAt: null,
        createdBy: ctx.user.id,
      });
      const sourceTickets = await dbCommerce.listTicketTypes(source.id, true);
      for (const tt of sourceTickets) {
        await dbCommerce.upsertTicketType({
          ...tt,
          id: undefined,
          eventId: duplicated.id,
          reservedQuantity: 0,
          soldQuantity: 0,
        });
      }
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'EVENT_DUPLICATED',
        entityType: 'EVENT',
        entityId: duplicated.id,
        eventId: duplicated.id,
        districtId: duplicated.districtId || null,
        details: { sourceEventId: source.id },
      });
      return NextResponse.json({ success: true, event: duplicated }, { status: 201 });
    }

    // Enforce direct publishing permission
    const canPublish = hasAdminPermission(ctx.user, 'canPublishDirectly');
    let requestedLifecycle = body.lifecycleStatus || 'DRAFT';
    if (!canPublish && ['PUBLISHED', 'SCHEDULED'].includes(requestedLifecycle)) {
      requestedLifecycle = 'PENDING_APPROVAL';
    }

    const saved = await db.upsertEvent({
      ...body,
      lifecycleStatus: requestedLifecycle,
      createdBy: ctx.user.id,
      approvedBy: requestedLifecycle === 'PUBLISHED' && isSuperAdmin(ctx.user) ? ctx.user.id : null,
      approvedAt: requestedLifecycle === 'PUBLISHED' && isSuperAdmin(ctx.user) ? new Date().toISOString() : null,
    });

    // Optional initial ticket type creation during wizard
    if (Array.isArray(body.ticketTypes)) {
      for (const tt of body.ticketTypes) {
        await dbCommerce.upsertTicketType({
          ...tt,
          eventId: saved.id,
          pricePaise: Number(tt.pricePaise || 0),
          totalQuantity: Number(tt.totalQuantity || 100),
        });
      }
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'EVENT_CREATED',
      entityType: 'EVENT',
      entityId: saved.id,
      eventId: saved.id,
      districtId: saved.districtId || null,
      details: { name: saved.name, slug: saved.slug, lifecycleStatus: saved.lifecycleStatus },
    });

    return NextResponse.json({ success: true, event: saved }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create event');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const targetId = body.eventId || body.id;
    const existing = targetId ? await db.getEventById(targetId) : null;
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    if (!canAccessEvent(ctx.user, existing) || !hasAdminPermission(ctx.user, 'canEditEvents')) {
      return NextResponse.json({ success: false, error: 'Forbidden for this event' }, { status: 403 });
    }

    // Approval / Rejection workflow (Super Admin only)
    if (body.action === 'APPROVE_PUBLISH') {
      if (!isSuperAdmin(ctx.user)) {
        return NextResponse.json({ success: false, error: 'Only Super Admin can approve events' }, { status: 403 });
      }
      const updated = await db.upsertEvent({
        ...existing,
        lifecycleStatus: 'PUBLISHED',
        approvedBy: ctx.user.id,
        approvedAt: new Date().toISOString(),
        rejectionReason: null,
      });
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'EVENT_APPROVED_PUBLISHED',
        entityType: 'EVENT',
        entityId: updated.id,
        eventId: updated.id,
        districtId: updated.districtId || null,
        details: { name: updated.name },
      });
      return NextResponse.json({ success: true, event: updated });
    }

    if (body.action === 'REJECT_EVENT') {
      if (!isSuperAdmin(ctx.user)) {
        return NextResponse.json({ success: false, error: 'Only Super Admin can reject events' }, { status: 403 });
      }
      const updated = await db.upsertEvent({
        ...existing,
        lifecycleStatus: 'DRAFT',
        rejectionReason: body.rejectionReason || 'Returned for revisions',
      });
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'EVENT_REJECTED',
        entityType: 'EVENT',
        entityId: updated.id,
        eventId: updated.id,
        details: { reason: updated.rejectionReason },
      });
      return NextResponse.json({ success: true, event: updated });
    }

    if (body.lifecycleStatus === 'CANCELLED' && !hasAdminPermission(ctx.user, 'canCancelEvents')) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to cancel events.' },
        { status: 403 }
      );
    }

    let nextLifecycle = body.lifecycleStatus ?? existing.lifecycleStatus;
    if (
      !hasAdminPermission(ctx.user, 'canPublishDirectly') &&
      ['PUBLISHED', 'SCHEDULED'].includes(nextLifecycle) &&
      existing.lifecycleStatus !== 'PUBLISHED'
    ) {
      nextLifecycle = 'PENDING_APPROVAL';
    }

    const updated = await db.upsertEvent({
      ...existing,
      ...body,
      id: existing.id,
      slug: body.slug || existing.slug,
      code: body.code || existing.code,
      name: body.name || existing.name,
      lifecycleStatus: nextLifecycle,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'EVENT_UPDATED',
      entityType: 'EVENT',
      entityId: updated.id,
      eventId: updated.id,
      districtId: updated.districtId || null,
      previousValues: { status: existing.status, lifecycleStatus: existing.lifecycleStatus, eventDate: existing.eventDate, venueName: existing.venueName },
      updatedValues: { status: updated.status, lifecycleStatus: updated.lifecycleStatus, eventDate: updated.eventDate, venueName: updated.venueName },
      details: { slug: updated.slug },
    });

    return NextResponse.json({ success: true, event: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update event');
  }
}
