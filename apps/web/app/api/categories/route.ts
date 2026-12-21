import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db, normalizeSlug } from '@/lib/server/db';
import { isSupabaseConfigured, updateDevStore } from '@/lib/server/store';
import { getSupabaseAdminClient } from '@/lib/server/supabase-db';

export async function GET(req: NextRequest) {
  try {
    const eventId = req.nextUrl.searchParams.get('eventId') || undefined;
    const includeInactive = req.nextUrl.searchParams.get('includeInactive') === 'true';

    const [platformCategories, eventCategories] = await Promise.all([
      db.listPlatformCategories(includeInactive),
      db.listEventCategories(eventId, includeInactive),
    ]);

    return NextResponse.json({
      success: true,
      platformCategories,
      eventCategories,
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load categories');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }

    const body = await req.json();
    if (body.kind === 'PLATFORM') {
      if (!isSuperAdmin(ctx.user)) {
        return NextResponse.json(
          { success: false, error: 'Only Super Admin can manage platform categories' },
          { status: 403 }
        );
      }
      const platformName = typeof body.name === 'string' ? body.name.trim() : '';
      if (!platformName) {
        return NextResponse.json(
          { success: false, error: 'Category name is required' },
          { status: 400 }
        );
      }
      const saved = await db.upsertPlatformCategory({
        ...body,
        name: platformName,
        slug: normalizeSlug(body.slug, platformName),
      });
      await db.logAudit({
        actorId: ctx.user.id,
        actorRole: ctx.user.role,
        action: 'PLATFORM_CATEGORY_SAVED',
        entityType: 'PLATFORM_CATEGORY',
        entityId: saved.id,
        details: { name: saved.name, slug: saved.slug },
      });
      return NextResponse.json({ success: true, category: saved });
    }

    // Event-specific competition category
    const eventId = body.eventId;
    if (!eventId) {
      return NextResponse.json({ success: false, error: 'eventId is required' }, { status: 400 });
    }
    const categoryName = typeof body.name === 'string' ? body.name.trim() : '';
    if (!categoryName) {
      return NextResponse.json({ success: false, error: 'Category name is required' }, { status: 400 });
    }
    const event = await db.getEventById(eventId);
    if (!event || !canAccessEvent(ctx.user, event)) {
      return NextResponse.json({ success: false, error: 'Event access denied' }, { status: 403 });
    }

    const resolvedEventCatSlug = normalizeSlug(body.slug, categoryName);

    if (!isSupabaseConfigured()) {
      let saved: any = null;
      updateDevStore((d) => {
        const existing = body.id ? d.eventCategories.find((c) => c.id === body.id) : null;
        if (existing) {
          Object.assign(existing, body, { name: categoryName, slug: resolvedEventCatSlug });
          saved = existing;
        } else {
          saved = {
            id: crypto.randomUUID(),
            eventId,
            slug: resolvedEventCatSlug,
            name: categoryName,
            tamilName: body.tamilName || null,
            description: body.description || '',
            imageUrl: body.imageUrl || null,
            eligibility: body.eligibility || null,
            participationInstructions: body.participationInstructions || null,
            preparationRequirements: body.preparationRequirements || null,
            judgingCriteria: body.judgingCriteria || [],
            rules: body.rules || null,
            additionalFeePaise: Number(body.additionalFeePaise || 0),
            maxCapacity: body.maxCapacity ?? null,
            isPublished: body.isPublished !== false,
            isDraft: Boolean(body.isDraft),
            registrationOpen: body.registrationOpen !== false,
            displayOrder: body.displayOrder ?? d.eventCategories.length + 1,
          };
          d.eventCategories.push(saved);
        }
      });
      return NextResponse.json({ success: true, category: saved });
    }

    const client = getSupabaseAdminClient();
    const { data, error } = await client
      .from('event_categories')
      .upsert({
        ...(body.id ? { id: body.id } : {}),
        event_id: eventId,
        slug: resolvedEventCatSlug,
        name: categoryName,
        tamil_name: body.tamilName || null,
        description: body.description || '',
        image_url: body.imageUrl || null,
        eligibility: body.eligibility || null,
        participation_instructions: body.participationInstructions || null,
        preparation_requirements: body.preparationRequirements || null,
        judging_criteria: body.judgingCriteria || [],
        rules: body.rules || null,
        additional_fee_paise: Number(body.additionalFeePaise || 0),
        max_capacity: body.maxCapacity ?? null,
        is_published: body.isPublished !== false,
        is_draft: Boolean(body.isDraft),
        registration_open: body.registrationOpen !== false,
        display_order: body.displayOrder ?? 1,
        updated_at: new Date().toISOString(),
      })
      .select('*')
      .single();
    if (error) throw new Error(error.message);
    return NextResponse.json({ success: true, category: data });
  } catch (err) {
    return handleApiError(err, 'Failed to save category');
  }
}
