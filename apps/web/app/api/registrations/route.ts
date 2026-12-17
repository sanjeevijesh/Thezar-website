import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  canAccessEvent,
  getAuthenticatedContext,
  handleApiError,
  isAdminRole,
  isSuperAdmin,
} from '@/lib/server/auth';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

const registrationSchema = z.object({
  eventId: z.string().min(1, 'Event selection is required'),
  categoryId: z.string().optional().nullable(),
  ticketTypeId: z.string().optional().nullable(),
  ticketQuantity: z.number().int().min(1).max(20).default(1),
  fullName: z.string().min(2, 'Full name is required').max(150),
  phone: z.string().regex(/^[6-9]\d{9}$/, 'Valid 10-digit Indian mobile number is required'),
  email: z.string().email('Valid email address is required'),
  district: z.string().min(2, 'District is required').max(100),
  districtId: z.string().optional().nullable(),
  city: z.string().min(2, 'City or town is required').max(100),
  dateOfBirth: z.string().optional().nullable(),
  guardianName: z.string().optional().nullable(),
  guardianPhone: z.string().optional().nullable(),
  cakeName: z.string().max(200).optional().nullable(),
  experienceLevel: z.string().max(60).optional().nullable(),
  participantDescription: z.string().max(2000).optional().nullable(),
  specialRequirements: z.string().max(500).optional().nullable(),
  registrationType: z.enum(['INDIVIDUAL', 'TEAM']).default('INDIVIDUAL'),
  teamName: z.string().max(200).optional().nullable(),
  teamMembers: z
    .array(
      z.object({
        fullName: z.string().min(2),
        phone: z.string().optional(),
        email: z.string().optional(),
        roleInTeam: z.string().optional(),
        age: z.number().int().optional(),
      })
    )
    .optional(),
  answersJson: z.record(z.any()).optional(),
  discountCode: z.string().optional(),
  acceptPolicies: z.boolean().optional(),
  submitForPayment: z.boolean().optional(),
});

export async function GET(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Authentication required' }, { status: 401 });
    }

    const scope = req.nextUrl.searchParams.get('scope');
    if (scope === 'all' && isAdminRole(ctx.user.role)) {
      const allRegs = await dbCommerce.listRegistrations();
      if (isSuperAdmin(ctx.user)) {
        return NextResponse.json({ success: true, registrations: allRegs });
      }
      const events = await db.listEvents({ includeUnpublished: true });
      const allowedEventIds = new Set(events.filter((e) => canAccessEvent(ctx.user, e)).map((e) => e.id));
      const scoped = allRegs.filter(
        (r) =>
          allowedEventIds.has(r.eventId) ||
          (r.districtId && ctx.user.districtIds?.includes(r.districtId))
      );
      return NextResponse.json({ success: true, registrations: scoped });
    }

    const [registrations, payments, tickets] = await Promise.all([
      dbCommerce.listRegistrations({ userId: ctx.user.id }),
      dbCommerce.listPayments({ userId: ctx.user.id }),
      dbCommerce.listTicketsForUser(ctx.user.id),
    ]);

    return NextResponse.json({
      success: true,
      registrations,
      payments,
      tickets,
      passes: tickets.map((t) => ({
        id: t.id,
        registrationId: t.registrationId || '',
        registrationCode: t.registrationCode || t.ticketCode,
        eventId: t.eventId,
        userId: t.userId,
        passToken: t.passToken,
        status: t.status,
        issuedAt: t.issuedAt,
      })),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to load registrations');
  }
}

export async function POST(req: NextRequest) {
  try {
    const ctx = await getAuthenticatedContext();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Please sign in to register.' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = registrationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Validation failed' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const targetEvent = await db.getEventById(input.eventId);
    if (!targetEvent) {
      return NextResponse.json({ success: false, error: 'Selected event not found' }, { status: 404 });
    }

    if (
      !targetEvent.registrationEnabled ||
      targetEvent.registrationAvailability === 'CLOSED' ||
      targetEvent.status === 'REGISTRATION_CLOSED' ||
      targetEvent.lifecycleStatus === 'CANCELLED'
    ) {
      return NextResponse.json(
        { success: false, error: `Registrations for ${targetEvent.name} are currently closed.` },
        { status: 403 }
      );
    }

    if (input.submitForPayment && !input.acceptPolicies) {
      return NextResponse.json(
        {
          success: false,
          error: 'You must accept the event rules, Terms & Conditions, Privacy Policy, and Refund Policy.',
        },
        { status: 400 }
      );
    }

    // Validate competition category if provided or if event has published competition categories
    const eventCategories = await db.listEventCategories(targetEvent.id, false);
    let selectedCategory = null;
    if (input.categoryId) {
      selectedCategory = eventCategories.find((c) => c.id === input.categoryId);
      if (!selectedCategory || !selectedCategory.registrationOpen) {
        return NextResponse.json(
          { success: false, error: 'Selected competition category is unavailable.' },
          { status: 400 }
        );
      }
    }

    // Resolve district ID from name if omitted
    let resolvedDistrictId = input.districtId || targetEvent.districtId || null;
    if (!resolvedDistrictId && input.district) {
      const districts = await db.listDistricts(true);
      const match = districts.find(
        (d) => d.name.toLowerCase() === input.district.trim().toLowerCase()
      );
      if (match) resolvedDistrictId = match.id;
    }

    // Validate active dynamic registration form fields if defined
    const formConfig = await dbCommerce.getRegistrationForm(targetEvent.id);
    if (formConfig && input.submitForPayment) {
      for (const field of formConfig.fields) {
        if (!field.isRequired) continue;
        if (field.fieldType === 'INFO_HEADING' || field.fieldType === 'SECTION_DIVIDER') continue;
        const val =
          input.answersJson?.[field.fieldKey] ??
          (input as any)[field.fieldKey];
        if (val === undefined || val === null || String(val).trim() === '') {
          return NextResponse.json(
            { success: false, error: `${field.label} is required.` },
            { status: 400 }
          );
        }
      }
    }

    // Server-side dynamic fee calculation (NEVER trust browser amounts, NEVER hardcode ₹100 globally)
    const ticketTypes = await dbCommerce.listTicketTypes(targetEvent.id, false);
    const selectedTicketType = input.ticketTypeId
      ? ticketTypes.find((t) => t.id === input.ticketTypeId)
      : ticketTypes[0] || null;

    if (input.ticketTypeId && !selectedTicketType) {
      return NextResponse.json({ success: false, error: 'Selected ticket type is unavailable.' }, { status: 400 });
    }

    const qty = input.ticketQuantity || 1;
    const baseUnitPricePaise = selectedTicketType
      ? selectedTicketType.pricePaise
      : targetEvent.isFree
      ? 0
      : targetEvent.registrationFeePaise;
    const categoryAddOnPaise = selectedCategory?.additionalFeePaise || 0;
    const subtotalPaise = baseUnitPricePaise * qty + categoryAddOnPaise;

    let discountPaise = 0;
    if (input.discountCode && subtotalPaise > 0) {
      const disc = await dbCommerce.validateDiscountCode(
        input.discountCode,
        targetEvent.id,
        subtotalPaise
      );
      if (!disc.valid) {
        return NextResponse.json({ success: false, error: disc.reason }, { status: 400 });
      }
      discountPaise = disc.discountPaise;
    }

    const totalPaise = Math.max(0, subtotalPaise - discountPaise);
    const isFreeSubmission = totalPaise === 0;
    const now = new Date().toISOString();

    let nextStatus: 'DRAFT' | 'PENDING_APPROVAL' | 'PENDING_PAYMENT' | 'CONFIRMED' = 'DRAFT';
    let nextPaymentStatus: 'UNPAID' | 'PAID' = 'UNPAID';

    if (input.submitForPayment) {
      if (isFreeSubmission) {
        nextPaymentStatus = 'PAID';
        nextStatus = targetEvent.requiresApproval ? 'PENDING_APPROVAL' : 'CONFIRMED';
      } else {
        nextStatus = 'PENDING_PAYMENT';
      }
    }

    const { registration, duplicateConfirmed } = await dbCommerce.upsertRegistration({
      eventId: targetEvent.id,
      eventCode: targetEvent.code,
      userId: ctx.user.id,
      districtId: resolvedDistrictId,
      categoryId: selectedCategory?.id || null,
      categoryName: selectedCategory?.name || null,
      formVersionId: formConfig?.activeVersionId || null,
      ticketTypeId: selectedTicketType?.id || null,
      ticketQuantity: qty,
      fullName: input.fullName,
      phone: input.phone,
      email: input.email,
      district: input.district,
      city: input.city,
      dateOfBirth: input.dateOfBirth || null,
      guardianName: input.guardianName || null,
      guardianPhone: input.guardianPhone || null,
      cakeName: input.cakeName || null,
      experienceLevel: input.experienceLevel || null,
      participantDescription: input.participantDescription || null,
      specialRequirements: input.specialRequirements || null,
      registrationType: input.registrationType,
      teamName: input.teamName || null,
      teamMembers: input.teamMembers,
      answersJson: input.answersJson || {},
      feePaise: totalPaise,
      discountCode: input.discountCode || null,
      discountPaise,
      totalPaise,
      status: nextStatus,
      paymentStatus: nextPaymentStatus,
      policyVersionAccepted: input.acceptPolicies ? 'v2.0-2026' : null,
      consentAcceptedAt: input.acceptPolicies ? now : null,
    });

    if (duplicateConfirmed) {
      return NextResponse.json(
        {
          success: false,
          error: `You already have a confirmed registration for ${targetEvent.name}.`,
          registration,
        },
        { status: 409 }
      );
    }

    // Reserve ticket inventory if a ticket type exists and submitting
    let ticketOrder = null;
    if (input.submitForPayment && selectedTicketType) {
      const res = await dbCommerce.createTicketOrderWithReservation({
        eventId: targetEvent.id,
        registrationId: registration.id,
        userId: ctx.user.id,
        items: [{ ticketTypeId: selectedTicketType.id, quantity: qty }],
        discountCode: input.discountCode,
        additionalFeePaise: categoryAddOnPaise,
      });
      if (!res.reserved) {
        return NextResponse.json({ success: false, error: res.error }, { status: 409 });
      }
      ticketOrder = res.order;
    }

    // Issue free-event digital ticket immediately if confirmed
    let issuedTickets: any[] = [];
    if (nextStatus === 'CONFIRMED' && isFreeSubmission) {
      const issued = await dbCommerce.issueTicketsForOrderOrRegistration({
        eventId: targetEvent.id,
        registration,
        ticketOrder,
        userId: ctx.user.id,
        attendeeName: registration.fullName,
        attendeePhone: registration.phone,
        attendeeEmail: registration.email,
      });
      issuedTickets = issued.tickets;

      await db.createNotification({
        userId: ctx.user.id,
        eventId: targetEvent.id,
        districtId: resolvedDistrictId,
        title: `Registration Confirmed — ${targetEvent.name}`,
        message: `Your registration (${registration.registrationCode}) is confirmed. Your Digital QR Event Pass is ready in your dashboard.`,
      });
    }

    return NextResponse.json({
      success: true,
      registration,
      ticketOrder,
      tickets: issuedTickets,
      requiresPayment: !isFreeSubmission && Boolean(input.submitForPayment),
    });
  } catch (err) {
    return handleApiError(err, 'Failed to save registration');
  }
}
