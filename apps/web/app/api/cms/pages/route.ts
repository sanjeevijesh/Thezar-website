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
import type { CmsSection } from '@/lib/types';

export async function GET(req: NextRequest) {
  try {
    const slug = req.nextUrl.searchParams.get('slug');
    const preview = req.nextUrl.searchParams.get('preview') === '1';

    let includeDrafts = false;
    if (preview) {
      const ctx = await getAuthenticatedContext();
      if (ctx && isSuperAdmin(ctx.user)) {
        includeDrafts = true;
      }
    }

    if (slug) {
      const data = await db.getCmsPageWithSections(slug, includeDrafts);
      if (!data.page) {
        return NextResponse.json({ success: false, error: 'Page not found' }, { status: 404 });
      }
      return NextResponse.json({ success: true, ...data });
    }

    const pages = await db.listCmsPages(includeDrafts);
    return NextResponse.json({ success: true, pages });
  } catch (err) {
    return handleApiError(err, 'Failed to load CMS pages');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }
    const body = await req.json();
    const page = await db.createCmsPage({
      slug: body.slug,
      title: body.title,
      tamilTitle: body.tamilTitle,
      seoTitle: body.seoTitle,
      seoDescription: body.seoDescription,
      status: body.status || 'DRAFT',
      createdBy: ctx.user.id,
    });

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'CMS_PAGE_CREATED',
      entityType: 'CMS_PAGE',
      entityId: page.id,
      details: { slug: page.slug, title: page.title },
    });

    return NextResponse.json({ success: true, page }, { status: 201 });
  } catch (err) {
    return handleApiError(err, 'Failed to create CMS page');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { pageId, slug, sections, changeSummary } = body as {
      pageId: string;
      slug?: string;
      sections: CmsSection[];
      changeSummary?: string;
    };

    if (!pageId || !Array.isArray(sections)) {
      return NextResponse.json({ success: false, error: 'pageId and sections array are required' }, { status: 400 });
    }

    const sanitizedSections = sections.map((s) => ({
      ...s,
      heading: s.heading ? sanitizeRichText(s.heading) : s.heading,
      description: s.description ? sanitizeRichText(s.description) : s.description,
      tamilDescription: s.tamilDescription ? sanitizeRichText(s.tamilDescription) : s.tamilDescription,
    }));

    const saved = await db.saveCmsPageSections(
      pageId,
      sanitizedSections,
      ctx.user.id,
      changeSummary || 'Updated CMS sections'
    );

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'CMS_PAGE_UPDATED',
      entityType: 'CMS_PAGE',
      entityId: pageId,
      details: { slug, sectionCount: saved.length, changeSummary },
    });

    // Invalidate relevant public caches immediately
    revalidatePath('/');
    if (slug && slug !== 'home') {
      revalidatePath(`/${slug}`);
    }

    return NextResponse.json({ success: true, sections: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to save CMS sections');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { pageId, slug, patch } = body;
    if (!pageId || !patch) {
      return NextResponse.json({ success: false, error: 'pageId and patch are required' }, { status: 400 });
    }

    const updated = await dbCms.updateCmsPageMeta(
      pageId,
      {
        title: patch.title ? sanitizeRichText(String(patch.title)) : undefined,
        tamilTitle: patch.tamilTitle !== undefined ? patch.tamilTitle : undefined,
        seoTitle: patch.seoTitle !== undefined ? sanitizeRichText(String(patch.seoTitle)) : undefined,
        seoDescription:
          patch.seoDescription !== undefined
            ? sanitizeRichText(String(patch.seoDescription))
            : undefined,
        ogTitle: patch.ogTitle !== undefined ? sanitizeRichText(String(patch.ogTitle)) : undefined,
        ogDescription:
          patch.ogDescription !== undefined
            ? sanitizeRichText(String(patch.ogDescription))
            : undefined,
        ogImageUrl: patch.ogImageUrl,
        canonicalUrl: patch.canonicalUrl,
        isNoindex: typeof patch.isNoindex === 'boolean' ? patch.isNoindex : undefined,
        status: patch.status,
      },
      ctx.user.id
    );

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'CMS_PAGE_SEO_UPDATED',
      entityType: 'CMS_PAGE',
      entityId: pageId,
      details: { slug, status: updated?.status },
    });

    revalidatePath('/');
    revalidatePath('/sitemap.xml');
    if (slug && slug !== 'home') {
      revalidatePath(`/${slug}`);
    }

    return NextResponse.json({ success: true, page: updated });
  } catch (err) {
    return handleApiError(err, 'Failed to update page settings');
  }
}
