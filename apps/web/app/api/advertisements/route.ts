import { NextRequest, NextResponse } from 'next/server';
import {
  canAccessDistrict,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope');
    const pagePath = req.nextUrl.searchParams.get('pagePath');
    const analytics = req.nextUrl.searchParams.get('analytics') === '1';

    if (scope === 'admin') {
      const ctx = await getAuthenticatedContext();
      if (!ctx || !isAdminRole(ctx.user.role)) {
        return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
      }
      if (analytics) {
        const summary = await db.getAdAnalyticsSummary();
        const filtered = isSuperAdmin(ctx.user)
          ? summary
          : summary.filter(
              (s) => !s.campaign.districtId || ctx.user.districtIds?.includes(s.campaign.districtId)
            );
        return NextResponse.json({ success: true, analytics: filtered });
      }
      const all = await db.listAdCampaigns(false);
      const filtered = isSuperAdmin(ctx.user)
        ? all
        : all.filter((c) => !c.districtId || ctx.user.districtIds?.includes(c.districtId));
      return NextResponse.json({ success: true, campaigns: filtered });
    }

    let active = await db.listAdCampaigns(true);
    if (pagePath) {
      active = active.filter(
        (c) =>
          c.targetPages.includes('*') ||
          c.targetPages.includes(pagePath) ||
          c.targetPages.some((p) => p.endsWith('*') && pagePath.startsWith(p.slice(0, -1)))
      );
    }
    return NextResponse.json({ success: true, campaigns: active });
  } catch (err) {
    return handleApiError(err, 'Failed to load advertisements');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role) || !hasAdminPermission(ctx.user, 'canManageAds')) {
      return NextResponse.json({ success: false, error: 'Advertisement management permission required' }, { status: 403 });
    }

    const body = await req.json();
    if (!isSuperAdmin(ctx.user)) {
      if (!body.districtId || !canAccessDistrict(ctx.user, body.districtId)) {
        return NextResponse.json(
          { success: false, error: 'District Admins can only create advertisements scoped to their assigned districts.' },
          { status: 403 }
        );
      }
    }

    const saved = await db.upsertAdCampaign({
      ...body,
      createdBy: ctx.user.id,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: body.id ? 'AD_CAMPAIGN_UPDATED' : 'AD_CAMPAIGN_CREATED',
      entityType: 'AD_CAMPAIGN',
      entityId: saved.id,
      eventId: saved.eventId || null,
      districtId: saved.districtId || null,
      details: { name: saved.name, adType: saved.adType, isActive: saved.isActive },
    });

    return NextResponse.json({ success: true, campaign: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to save advertisement campaign');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    if (!body.campaignId || !body.eventType) {
      return NextResponse.json({ success: false, error: 'campaignId and eventType required' }, { status: 400 });
    }
    const ctx = await getAuthenticatedContext().catch(() => null);
    await db.recordAdAnalytics({
      campaignId: body.campaignId,
      eventType: body.eventType,
      sessionId: body.sessionId || null,
      userId: ctx?.user.id || null,
      pagePath: body.pagePath || null,
      deviceType: body.deviceType || null,
    });
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to record campaign analytics');
  }
}
