import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

const districtSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2).max(10),
  name: z.string().min(2).max(100),
  tamilName: z.string().max(150).optional().nullable(),
  slug: z.string().min(2).max(100),
  zone: z.string().min(2).max(50),
  state: z.string().min(2).max(100).default('Tamil Nadu'),
  headquarters: z.string().max(100).optional().nullable(),
  description: z.string().max(2000).optional().nullable(),
  tamilDescription: z.string().max(2000).optional().nullable(),
  bannerUrl: z.string().optional().nullable(),
  contactName: z.string().max(150).optional().nullable(),
  contactPhone: z.string().max(25).optional().nullable(),
  contactEmail: z.string().email().optional().nullable().or(z.literal('')),
  isActive: z.boolean().optional(),
  isPublic: z.boolean().optional(),
  displayOrder: z.number().int().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope');
    const includeStats = req.nextUrl.searchParams.get('includeStats') === 'true';
    let includeHidden = false;

    if (scope === 'admin') {
      const ctx = await getAuthenticatedContext();
      if (!ctx || !isAdminRole(ctx.user.role)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
      }
      includeHidden = isSuperAdmin(ctx.user);
    }

    const districts = await db.listDistricts(includeHidden);

    if (!includeStats) {
      return NextResponse.json({ success: true, districts });
    }

    const [events, registrations, payments, attendance, tickets] = await Promise.all([
      db.listEvents({ includeUnpublished: includeHidden }),
      dbCommerce.listRegistrations(),
      dbCommerce.listPayments(),
      dbCommerce.listAttendance(),
      Promise.resolve([] as any[]),
    ]);
    void tickets;

    const enriched = districts.map((d) => {
      const dEvents = events.filter((e) => e.districtId === d.id || e.districtIds?.includes(d.id));
      const dEventIds = new Set(dEvents.map((e) => e.id));
      const dRegs = registrations.filter((r) => r.districtId === d.id || dEventIds.has(r.eventId));
      const dConfirmed = dRegs.filter((r) => r.status === 'CONFIRMED').length;
      const dAtt = attendance.filter((a) => a.districtId === d.id || dEventIds.has(a.eventId)).length;
      const dPaid = payments.filter((p) => (p.districtId === d.id || (p.eventId && dEventIds.has(p.eventId))) && p.status === 'CAPTURED');
      const capturedPaise = dPaid.reduce((acc, p) => acc + p.amountPaise, 0);

      return {
        ...d,
        stats: {
          totalEvents: dEvents.length,
          upcomingEvents: dEvents.filter((e) => ['PUBLISHED', 'SCHEDULED'].includes(e.lifecycleStatus)).length,
          completedEvents: dEvents.filter((e) => e.lifecycleStatus === 'COMPLETED').length,
          totalRegistrations: dRegs.length,
          confirmedRegistrations: dConfirmed,
          capturedPaise,
          attendanceCount: dAtt,
          attendancePercentage: dConfirmed > 0 ? Math.round((dAtt / dConfirmed) * 100) : 0,
        },
      };
    });

    return NextResponse.json({ success: true, districts: enriched });
  } catch (err) {
    return handleApiError(err, 'Failed to load districts');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const parsed = districtSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid district details' },
        { status: 400 }
      );
    }

    const saved = await db.upsertDistrict({
      ...parsed.data,
      contactEmail: parsed.data.contactEmail || null,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: parsed.data.id ? 'DISTRICT_UPDATED' : 'DISTRICT_CREATED',
      entityType: 'DISTRICT',
      entityId: saved.id,
      districtId: saved.id,
      details: { name: saved.name, code: saved.code, slug: saved.slug },
    });

    return NextResponse.json({ success: true, district: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to save district');
  }
}
