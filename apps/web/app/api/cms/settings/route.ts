import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getAuthenticatedContext,
  handleApiError,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET() {
  try {
    const settings = await db.getSiteSettings();
    return NextResponse.json({ success: true, settings });
  } catch (err) {
    return handleApiError(err, 'Failed to load settings');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const body = await req.json();
    const updated = await db.updateSiteSettings(body, ctx.user.id);
    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'SITE_SETTINGS_UPDATED',
      entityType: 'SITE_SETTINGS',
      details: body,
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update settings');
  }
}
