import { NextRequest, NextResponse } from 'next/server';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    const preview = req.nextUrl.searchParams.get('preview') === '1';

    let allowUnpublished = false;
    if (preview) {
      const ctx = await getAuthenticatedContext();
      if (ctx && isAdminRole(ctx.user.role)) {
        allowUnpublished = true;
      }
    }

    const { event, redirectToSlug } = await db.getEventBySlugOrRedirect(slug, allowUnpublished);
    if (!event) {
      return NextResponse.json({ success: false, error: 'Event not found' }, { status: 404 });
    }

    if (preview && allowUnpublished) {
      const ctx = await getAuthenticatedContext();
      if (ctx && !canAccessEvent(ctx.user, event)) {
        return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
      }
    }

    const [categories, schedules, subResources, ticketTypes, registrationForm, gallery, announcements, district] =
      await Promise.all([
        db.listEventCategories(event.id, allowUnpublished),
        db.listSchedules(event.id),
        db.listEventSubResources(event.id),
        dbCommerce.listTicketTypes(event.id, allowUnpublished),
        dbCommerce.getRegistrationForm(event.id),
        db.listGallery(true),
        db.listAnnouncements(true),
        event.districtId ? db.getDistrictById(event.districtId) : Promise.resolve(null),
      ]);

    return NextResponse.json({
      success: true,
      redirectToSlug: redirectToSlug || null,
      event,
      district,
      categories,
      schedules,
      ...subResources,
      ticketTypes,
      registrationForm,
      gallery: gallery.filter((g) => g.eventId === event.id),
      announcements: announcements.filter((a) => a.eventId === event.id),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load event');
  }
}
