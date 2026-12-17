import { NextRequest, NextResponse } from 'next/server';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  hasAdminPermission,
  isAdminRole,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId } = await context.params;
    const form = await dbCommerce.getRegistrationForm(eventId);
    return NextResponse.json({ success: true, form });
  } catch (err) {
    return handleApiError(err, 'Failed to load registration form');
  }
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ eventId: string }> }
) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const { eventId } = await context.params;
    const event = await db.getEventById(eventId);
    if (!event || !canAccessEvent(ctx.user, event) || !hasAdminPermission(ctx.user, 'canEditEvents')) {
      return NextResponse.json({ success: false, error: 'Forbidden for this event' }, { status: 403 });
    }

    const body = await req.json();
    const saved = await dbCommerce.saveRegistrationForm(
      eventId,
      {
        name: body.name || `${event.name} Registration Form`,
        description: body.description,
        isMultiStep: body.isMultiStep,
        allowSaveResume: body.allowSaveResume,
        allowTeam: body.allowTeam,
        maxTeamSize: body.maxTeamSize,
        fields: Array.isArray(body.fields) ? body.fields : [],
      },
      ctx.user.id
    );

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'REGISTRATION_FORM_PUBLISHED',
      entityType: 'REGISTRATION_FORM',
      entityId: saved.id,
      eventId,
      districtId: event.districtId || null,
      details: { versionNumber: saved.activeVersionNumber, fieldCount: saved.fields.length },
    });

    return NextResponse.json({ success: true, form: saved });
  } catch (err) {
    return handleApiError(err, 'Failed to save registration form');
  }
}
