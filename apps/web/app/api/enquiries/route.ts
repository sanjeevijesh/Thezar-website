import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { isSupabaseConfigured, updateDevStore } from '@/lib/server/store';
import { getSupabaseAdminClient } from '@/lib/server/supabase-db';

const enquirySchema = z.object({
  fullName: z.string().min(2, 'Full name is required').max(150),
  phone: z.string().min(8, 'Valid mobile number is required').max(20),
  email: z.string().email('Valid email address is required'),
  registrationCode: z.string().max(30).optional(),
  eventId: z.string().optional(),
  districtId: z.string().optional(),
  category: z.string().min(2).max(80),
  subject: z.string().min(3, 'Subject is required').max(250),
  message: z.string().min(10, 'Please enter at least 10 characters').max(2000),
  consentAccepted: z.boolean().refine((v) => v === true, 'Consent is required'),
  website: z.string().max(0).optional(),
});

export async function GET() {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    let enquiries = await db.listEnquiries();
    if (!isSuperAdmin(ctx.user)) {
      enquiries = enquiries.filter(
        (e) => !e.districtId || ctx.user.districtIds?.includes(e.districtId)
      );
    }
    return NextResponse.json({ success: true, enquiries });
  } catch (err) {
    return handleApiError(err, 'Failed to load enquiries');
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid enquiry submission' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const enquiry = await db.createEnquiry({
      eventId: input.eventId || null,
      districtId: input.districtId || null,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email,
      registrationCode: input.registrationCode || null,
      category: input.category,
      subject: input.subject,
      message: input.message,
      consentAccepted: input.consentAccepted,
    });

    return NextResponse.json({
      success: true,
      message:
        'Thank you for reaching out to THEZAR. Our team will review your enquiry and get back to you.',
      enquiryId: enquiry.id,
    });
  } catch (err) {
    return handleApiError(err, 'Failed to submit enquiry');
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx || !isAdminRole(ctx.user.role)) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    const { enquiryId, status, adminNotes } = await req.json();
    if (!enquiryId) {
      return NextResponse.json({ success: false, error: 'enquiryId is required' }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      updateDevStore((data) => {
        const target = data.enquiries.find((e) => e.id === enquiryId);
        if (!target) return;
        if (status) target.status = status;
        if (adminNotes !== undefined) target.adminNotes = adminNotes;
      });
    } else {
      const client = getSupabaseAdminClient();
      const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (status) patch.status = status;
      if (adminNotes !== undefined) patch.admin_notes = adminNotes;
      await client.from('contact_enquiries').update(patch).eq('id', enquiryId);
    }

    await db.logAudit({
      actorId: ctx.user.id,
      actorRole: ctx.user.role,
      action: 'UPDATE_ENQUIRY',
      entityType: 'ENQUIRY',
      entityId: enquiryId,
      details: { status },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return handleApiError(err, 'Failed to update enquiry');
  }
}
