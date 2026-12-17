import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getAuthenticatedContext,
  handleApiError,
  isSuperAdmin,
} from '@/lib/server/auth';
import { sanitizeRichText } from '@/lib/server/crypto';
import { db } from '@/lib/server/db';
import { dbCms } from '@/lib/server/db-cms';

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get('scope');
    let activeOnly = true;
    if (scope === 'admin') {
      const ctx = await getAuthenticatedContext();
      if (!ctx || !isSuperAdmin(ctx.user)) {
        return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
      }
      activeOnly = false;
    }

    const [banners, settings] = await Promise.all([
      dbCms.listHeroBanners(activeOnly),
      dbCms.getHeroSettings(),
    ]);
    return NextResponse.json({ success: true, banners, settings });
  } catch (err) {
    return handleApiError(err, 'Failed to load hero banners');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const body = await req.json();

    if (body.action === 'SAVE_SETTINGS') {
      const settings = await dbCms.saveHeroSettings(body.settings || {}, ctx.user.id);
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'HERO_SETTINGS_UPDATED',
        entityType: 'HERO_SETTINGS',
        details: settings as unknown as Record<string, unknown>,
      });
      revalidatePath('/');
      return NextResponse.json({ success: true, settings });
    }

    if (body.action === 'REORDER' && Array.isArray(body.orderedIds)) {
      await dbCms.reorderHeroBanners(body.orderedIds);
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'HERO_BANNERS_REORDERED',
        entityType: 'HERO_BANNER',
        details: { count: body.orderedIds.length },
      });
      revalidatePath('/');
      return NextResponse.json({ success: true });
    }

    const payload = body.banner || body;
    if (!payload.title || !payload.desktopImageUrl) {
      return NextResponse.json(
        { success: false, error: 'Banner title and desktop image URL are required' },
        { status: 400 }
      );
    }

    const banner = await dbCms.upsertHeroBanner(
      {
        ...payload,
        title: sanitizeRichText(String(payload.title)),
        subtitle: payload.subtitle ? sanitizeRichText(String(payload.subtitle)) : payload.subtitle,
        description: payload.description ? sanitizeRichText(String(payload.description)) : payload.description,
      },
      ctx.user.id
    );

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: payload.id ? 'HERO_BANNER_UPDATED' : 'HERO_BANNER_CREATED',
      entityType: 'HERO_BANNER',
      entityId: banner.id,
      details: { title: banner.title, status: banner.status },
    });

    revalidatePath('/');
    return NextResponse.json({ success: true, banner }, { status: payload.id ? 200 : 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to save hero banner');
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, error: 'Banner id is required' }, { status: 400 });
    }
    await dbCms.deleteHeroBanner(id);
    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'HERO_BANNER_DELETED',
      entityType: 'HERO_BANNER',
      entityId: id,
      details: {},
    });
    revalidatePath('/');
    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to delete hero banner');
  }
}
