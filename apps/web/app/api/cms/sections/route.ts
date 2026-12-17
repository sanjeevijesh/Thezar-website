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

function revalidateCmsSlug(slug: string) {
  revalidatePath('/');
  if (slug && slug !== 'home') {
    revalidatePath(`/${slug}`);
  }
  if (slug === 'contact' || slug === 'footer') {
    revalidatePath('/', 'layout');
  }
}

export async function PUT(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isSuperAdmin(ctx.user)) {
      return NextResponse.json({ success: false, error: 'Super Admin access required' }, { status: 403 });
    }

    const body = await req.json();
    const { slug, sectionKey, section, changeSummary } = body as {
      slug: string;
      sectionKey: string;
      section: Partial<CmsSection> & { blockType: CmsSection['blockType'] };
      changeSummary?: string;
    };

    if (!slug || !sectionKey || !section?.blockType) {
      return NextResponse.json(
        { success: false, error: 'slug, sectionKey, and section.blockType are required' },
        { status: 400 }
      );
    }

    const cleanSection = {
      ...section,
      heading: section.heading ? sanitizeRichText(section.heading) : section.heading,
      subheading: section.subheading ? sanitizeRichText(section.subheading) : section.subheading,
      description: section.description ? sanitizeRichText(section.description) : section.description,
      tamilDescription: section.tamilDescription
        ? sanitizeRichText(section.tamilDescription)
        : section.tamilDescription,
    };

    const sections = await dbCms.upsertSingleCmsSection(
      slug,
      sectionKey,
      cleanSection,
      ctx.user.id,
      changeSummary || `Updated ${sectionKey} on /${slug}`
    );

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'CMS_SECTION_SAVED',
      entityType: 'CMS_SECTION',
      details: { slug, sectionKey, status: cleanSection.status || 'PUBLISHED' },
    });

    revalidateCmsSlug(slug);
    return NextResponse.json({ success: true, sections });
  } catch (err) {
    return handleApiError(err, 'Failed to save CMS section');
  }
}
