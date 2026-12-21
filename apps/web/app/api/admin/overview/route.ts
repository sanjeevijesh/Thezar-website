import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { sanitizeCsvCell } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';
import { isSupabaseConfigured, updateDevStore } from '@/lib/server/store';
import { getSupabaseAdminClient } from '@/lib/server/supabase-db';

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const filterEventId = req.nextUrl.searchParams.get('eventId') || undefined;
    const filterDistrictId = req.nextUrl.searchParams.get('districtId') || undefined;
    const rangeFilter = req.nextUrl.searchParams.get('range') || 'ALL';
    const exportType = req.nextUrl.searchParams.get('export');

    const [
      allEvents,
      allDistricts,
      allRegistrations,
      allTickets,
      allPayments,
      allRefunds,
      allAttendance,
      announcements,
      allCategories,
      schedules,
      gallery,
      enquiries,
      auditLogs,
      adCampaigns,
    ] = await Promise.all([
      db.listEvents({ includeUnpublished: true }),
      db.listDistricts(isSuperAdmin(ctx.user)),
      dbCommerce.listRegistrations(),
      dbCommerce.listTickets(),
      dbCommerce.listPayments(),
      dbCommerce.listRefunds(),
      dbCommerce.listAttendance(),
      db.listAnnouncements(false),
      db.listEventCategories(undefined, true),
      db.listSchedules(),
      db.listGallery(false),
      db.listEnquiries(),
      db.listAuditLogs({ limit: 80 }),
      db.listAdCampaigns(false),
    ]);

    const scopedEvents = isSuperAdmin(ctx.user)
      ? allEvents
      : allEvents.filter((e) => canAccessEvent(ctx.user, e));
    const scopedEventIds = new Set(scopedEvents.map((e) => e.id));

    let registrations = isSuperAdmin(ctx.user)
      ? allRegistrations
      : allRegistrations.filter(
          (r) =>
            scopedEventIds.has(r.eventId) ||
            (r.districtId && ctx.user.districtIds?.includes(r.districtId))
        );

    let payments = isSuperAdmin(ctx.user)
      ? allPayments
      : allPayments.filter(
          (p) =>
            (p.eventId && scopedEventIds.has(p.eventId)) ||
            (p.districtId && ctx.user.districtIds?.includes(p.districtId))
        );

    let attendance = isSuperAdmin(ctx.user)
      ? allAttendance
      : allAttendance.filter((a) => scopedEventIds.has(a.eventId));

    let tickets = isSuperAdmin(ctx.user)
      ? allTickets
      : allTickets.filter((t) => scopedEventIds.has(t.eventId));

    let refunds = isSuperAdmin(ctx.user)
      ? allRefunds
      : allRefunds.filter((r) => r.eventId && scopedEventIds.has(r.eventId));

    if (filterEventId && filterEventId !== 'ALL') {
      registrations = registrations.filter((r) => r.eventId === filterEventId);
      tickets = tickets.filter((t) => t.eventId === filterEventId);
      payments = payments.filter((p) => p.eventId === filterEventId);
      attendance = attendance.filter((a) => a.eventId === filterEventId);
      refunds = refunds.filter((r) => r.eventId === filterEventId);
    }

    if (filterDistrictId && filterDistrictId !== 'ALL') {
      registrations = registrations.filter((r) => r.districtId === filterDistrictId);
      payments = payments.filter((p) => p.districtId === filterDistrictId);
      attendance = attendance.filter((a) => a.districtId === filterDistrictId);
    }

    if (rangeFilter !== 'ALL') {
      const now = new Date();
      let cutoff = 0;
      if (rangeFilter === 'TODAY') {
        cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      } else if (rangeFilter === '7D') {
        cutoff = now.getTime() - 7 * 86400000;
      } else if (rangeFilter === '30D') {
        cutoff = now.getTime() - 30 * 86400000;
      } else if (rangeFilter === 'MONTH') {
        cutoff = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
      } else if (rangeFilter === 'YEAR') {
        cutoff = new Date(now.getFullYear(), 0, 1).getTime();
      }
      if (cutoff > 0) {
        registrations = registrations.filter((r) => new Date(r.createdAt).getTime() >= cutoff);
        payments = payments.filter((p) => new Date(p.createdAt).getTime() >= cutoff);
        attendance = attendance.filter((a) => new Date(a.checkedInAt).getTime() >= cutoff);
      }
    }

    if (exportType === 'registrations') {
      if (!hasAdminPermission(ctx.user, 'canExportParticipants')) {
        return NextResponse.json({ success: false, error: 'Export permission denied' }, { status: 403 });
      }
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'EXPORT_PARTICIPANTS_CSV',
        entityType: 'REPORT',
        eventId: filterEventId || null,
        districtId: filterDistrictId || null,
        details: { rowCount: registrations.length },
      });

      const header =
        'Registration ID,Event ID,Name,Phone,Email,District,City,Category,Status,Payment Status,Fee (INR),Created At\n';
      const rows = registrations
        .map((r) =>
          [
            sanitizeCsvCell(r.registrationCode),
            sanitizeCsvCell(r.eventId),
            sanitizeCsvCell(r.fullName),
            sanitizeCsvCell(r.phone),
            sanitizeCsvCell(r.email),
            sanitizeCsvCell(r.district),
            sanitizeCsvCell(r.city),
            sanitizeCsvCell(r.categoryName || ''),
            sanitizeCsvCell(r.status),
            sanitizeCsvCell(r.paymentStatus),
            sanitizeCsvCell((r.feePaise / 100).toFixed(2)),
            sanitizeCsvCell(r.createdAt),
          ].join(',')
        )
        .join('\n');
      return new NextResponse(header + rows, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="thezar-registrations-report.csv"',
        },
      });
    }

    if (exportType === 'payments') {
      if (!hasAdminPermission(ctx.user, 'canViewReports')) {
        return NextResponse.json({ success: false, error: 'Report permission denied' }, { status: 403 });
      }
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'EXPORT_PAYMENTS_CSV',
        entityType: 'REPORT',
        eventId: filterEventId || null,
        districtId: filterDistrictId || null,
        details: { rowCount: payments.length },
      });

      const header =
        'Transaction ID,Order ID,Registration ID,Participant,Amount (INR),Status,Verified Via,Paid At\n';
      const rows = payments
        .map((p) =>
          [
            sanitizeCsvCell(p.gatewayPaymentId || p.id),
            sanitizeCsvCell(p.gatewayOrderId),
            sanitizeCsvCell(p.registrationCode),
            sanitizeCsvCell(p.participantName),
            sanitizeCsvCell((p.amountPaise / 100).toFixed(2)),
            sanitizeCsvCell(p.status),
            sanitizeCsvCell(p.verifiedVia || ''),
            sanitizeCsvCell(p.paidAt || p.createdAt),
          ].join(',')
        )
        .join('\n');
      return new NextResponse(header + rows, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="thezar-payments-report.csv"',
        },
      });
    }

    if (exportType === 'attendance') {
      if (!hasAdminPermission(ctx.user, 'canExportParticipants')) {
        return NextResponse.json({ success: false, error: 'Export permission denied' }, { status: 403 });
      }
      const header = 'Registration Code,Participant,Event ID,Method,Location,Manual Override,Checked In At\n';
      const rows = attendance
        .map((a) =>
          [
            sanitizeCsvCell(a.registrationCode),
            sanitizeCsvCell(a.participantName),
            sanitizeCsvCell(a.eventId),
            sanitizeCsvCell(a.checkInMethod),
            sanitizeCsvCell(a.entryLocation || 'Main Gate'),
            sanitizeCsvCell(a.isManualOverride ? 'YES' : 'NO'),
            sanitizeCsvCell(a.checkedInAt),
          ].join(',')
        )
        .join('\n');
      return new NextResponse(header + rows, {
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'Content-Disposition': 'attachment; filename="thezar-attendance-report.csv"',
        },
      });
    }

    const capturedPayments = payments.filter((p) => p.status === 'CAPTURED');
    const failedPayments = payments.filter((p) => p.status === 'FAILED').length;
    const pendingPayments = registrations.filter((r) => r.paymentStatus === 'PENDING').length;
    const grossRevenuePaise = capturedPayments.reduce((acc, p) => acc + p.amountPaise, 0);
    const refundTotalPaise = refunds
      .filter((r) => r.status === 'PROCESSED' || r.status === 'INITIATED')
      .reduce((acc, r) => acc + r.amountPaise, 0);
    const netRevenuePaise = Math.max(0, grossRevenuePaise - refundTotalPaise);

    const confirmedParticipants = registrations.filter((r) => r.status === 'CONFIRMED').length;
    const pendingApprovals = scopedEvents.filter((e) => e.lifecycleStatus === 'PENDING_APPROVAL').length;
    const attendancePercentage =
      confirmedParticipants > 0 ? Math.round((attendance.length / confirmedParticipants) * 100) : 0;

    const byEvent = scopedEvents.map((evt) => ({
      id: evt.id,
      name: evt.name,
      slug: evt.slug,
      registrations: registrations.filter((r) => r.eventId === evt.id).length,
      confirmed: registrations.filter((r) => r.eventId === evt.id && r.status === 'CONFIRMED').length,
      revenuePaise: capturedPayments
        .filter((p) => p.eventId === evt.id)
        .reduce((acc, p) => acc + p.amountPaise, 0),
    }));

    const byDistrict = allDistricts
      .map((d) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        registrations: registrations.filter((r) => r.districtId === d.id || r.district.toLowerCase() === d.name.toLowerCase()).length,
        events: scopedEvents.filter((e) => e.districtId === d.id).length,
      }))
      .filter((x) => x.registrations > 0 || x.events > 0)
      .slice(0, 12);

    const byCategory = allCategories
      .filter((c) => scopedEventIds.has(c.eventId))
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        count: registrations.filter((r) => r.categoryId === cat.id).length,
      }));

    return NextResponse.json({
      success: true,
      role: ctx.user.role,
      permissions: ctx.user.permissions,
      assignedDistrictIds: ctx.user.districtIds || [],
      stats: {
        totalEvents: scopedEvents.length,
        upcomingEvents: scopedEvents.filter((e) => ['PUBLISHED', 'SCHEDULED'].includes(e.lifecycleStatus)).length,
        completedEvents: scopedEvents.filter((e) => e.lifecycleStatus === 'COMPLETED').length,
        pendingEventApprovals: pendingApprovals,
        activeDistricts: allDistricts.filter((d) => d.isActive).length,
        totalRegistrations: registrations.length,
        confirmedParticipants,
        pendingRegistrations: registrations.filter((r) =>
          ['DRAFT', 'PENDING_PAYMENT', 'PENDING_APPROVAL'].includes(r.status)
        ).length,
        successfulPayments: capturedPayments.length,
        failedPayments,
        pendingPayments,
        grossRevenuePaise,
        refundTotalPaise,
        netRevenuePaise,
        attendanceCount: attendance.length,
        attendancePercentage,
        activeAdCampaigns: adCampaigns.filter((a) => a.isActive).length,
        publishedGalleryCount: gallery.filter((g) => g.isPublished).length,
      },
      byEvent,
      byDistrict,
      byCategory,
      registrations,
      tickets,
      payments,
      refunds,
      attendance,
      announcements,
      categories: allCategories.filter((c) => scopedEventIds.has(c.eventId)),
      schedules: schedules.filter((s) => scopedEventIds.has(s.eventId)),
      gallery,
      enquiries,
      auditLogs: isSuperAdmin(ctx.user)
        ? auditLogs
        : auditLogs.filter((l) => !l.districtId || ctx.user.districtIds?.includes(l.districtId)),
      events: scopedEvents,
      districts: isSuperAdmin(ctx.user)
        ? allDistricts
        : allDistricts.filter((d) => ctx.user.districtIds?.includes(d.id)),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load admin overview');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    const { action, payload } = body as { action: string; payload: any };

    if (!isSupabaseConfigured()) {
      updateDevStore((data) => {
        if (action === 'CREATE_ANNOUNCEMENT') {
          const now = new Date().toISOString();
          data.announcements.unshift({
            id: crypto.randomUUID(),
            eventId: payload.eventId || null,
            districtId: payload.districtId || null,
            title: payload.title,
            message: payload.message,
            status: payload.status || 'PUBLISHED',
            isPinned: Boolean(payload.isPinned),
            publishedAt: payload.status === 'PUBLISHED' ? now : null,
            createdAt: now,
          });
        } else if (action === 'TOGGLE_CATEGORY') {
          const cat = data.eventCategories.find((c) => c.id === payload.categoryId);
          if (cat) {
            if (payload.isPublished !== undefined) cat.isPublished = Boolean(payload.isPublished);
            if (payload.registrationOpen !== undefined) cat.registrationOpen = Boolean(payload.registrationOpen);
          }
        } else if (action === 'ADD_GALLERY_IMAGE') {
          data.gallery.push({
            id: crypto.randomUUID(),
            eventId: payload.eventId || null,
            districtId: payload.districtId || null,
            title: payload.title,
            caption: payload.caption || '',
            category: payload.category || 'Event Highlights',
            imageUrl: payload.imageUrl,
            isPromotional: Boolean(payload.isPromotional),
            isPublished: true,
            displayOrder: data.gallery.length + 1,
          });
        }
      });
    } else {
      const client = getSupabaseAdminClient();
      if (action === 'CREATE_ANNOUNCEMENT') {
        await client.from('event_announcements').insert({
          event_id: payload.eventId || null,
          district_id: payload.districtId || null,
          title: payload.title,
          message: payload.message,
          status: payload.status || 'PUBLISHED',
          is_pinned: Boolean(payload.isPinned),
          published_at: payload.status === 'PUBLISHED' ? new Date().toISOString() : null,
          created_by: ctx.user.id,
        });
      } else if (action === 'TOGGLE_CATEGORY') {
        const patch: Record<string, unknown> = {};
        if (payload.isPublished !== undefined) patch.is_published = Boolean(payload.isPublished);
        if (payload.registrationOpen !== undefined) patch.registration_open = Boolean(payload.registrationOpen);
        await client.from('event_categories').update(patch).eq('id', payload.categoryId);
      } else if (action === 'ADD_GALLERY_IMAGE') {
        await client.from('gallery_images').insert({
          event_id: payload.eventId || null,
          district_id: payload.districtId || null,
          title: payload.title,
          caption: payload.caption || '',
          category: payload.category || 'Event Highlights',
          image_url: payload.imageUrl,
          is_promotional: Boolean(payload.isPromotional),
          is_published: true,
        });
      }
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action,
      entityType: 'ADMIN_ACTION',
      entityId: payload?.id || payload?.categoryId || payload?.eventId || null,
      details: payload || {},
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Admin action failed');
  }
}
