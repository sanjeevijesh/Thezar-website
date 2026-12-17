import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import {
  getAuthenticatedContext,
  handleApiError,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';

export async function GET(req: NextRequest) {
  try {
    const includeHidden = req.nextUrl.searchParams.get('includeHidden') === 'true';
    const items = await db.listNavigationItems(includeHidden);
    return NextResponse.json({ success: true, items });
  } catch (err) {
    return handleApiError(err, 'Failed to load navigation');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const body = await req.json();
    if (!Array.isArray(body.items)) {
      return NextResponse.json({ success: false, error: 'items array is required' }, { status: 400 });
    }
    const invalidUrl = body.items.find(
      (i: any) =>
        typeof i.href !== 'string' ||
        /^(javascript|data|vbscript):/i.test(i.href.trim()) ||
        (!i.href.startsWith('/') && !i.href.startsWith('https://') && !i.href.startsWith('http://'))
    );
    if (invalidUrl) {
      return NextResponse.json(
        { success: false, error: 'All navigation links must begin with /, https://, or http://' },
        { status: 400 }
      );
    }
    const saved = await db.saveNavigationItems(body.items);
    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'NAVIGATION_UPDATED',
      entityType: 'CMS_NAVIGATION',
      details: { itemCount: saved.length },
    });
    revalidatePath('/', 'layout');
    return NextResponse.json({ success: true, items: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to update navigation');
  }
}
