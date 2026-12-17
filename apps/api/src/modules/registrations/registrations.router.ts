import { Router, Request, Response } from 'express';
import { supabaseAdmin } from '../../common/supabase.js';
import { authGuard, requireRole } from '../../guards/auth.js';
import { fullRegistrationRequestSchema } from '@thezar/validation';
import { TAMIL_NADU_DISTRICTS } from '@thezar/shared';

export const registrationsRouter = Router();

// In-memory registrations store for testing / local zero-setup demo
const localRegistrations: any[] = [];
let localCounter = 1;

// POST /api/v1/registrations - Multi-step registration submission
registrationsRouter.post('/', authGuard, async (req: Request, res: Response) => {
  const parseResult = fullRegistrationRequestSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid registration submission data',
        details: parseResult.error.flatten(),
      },
    });
  }

  const { competitionId, districtId, personalDetails, address, categoryCode, categoryData, documents } =
    parseResult.data;

  const userId = req.user?.id || '00000000-0000-0000-0000-000000000001';

  try {
    // Determine district code
    let districtCode = 'TVL';
    const foundDistrict = TAMIL_NADU_DISTRICTS.find((d) => d.slug === districtId || d.code === districtId);
    if (foundDistrict) {
      districtCode = foundDistrict.code;
    }

    // Generate atomic contestant code
    const year = 2026;
    const formattedCode = `THZ-${year}-${districtCode}-${String(localCounter++).padStart(5, '0')}`;

    const registrationRecord = {
      id: `reg-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      user_id: userId,
      competition_id: competitionId,
      district_id: districtId,
      contestant_code: formattedCode,
      status: 'PENDING_VERIFICATION',
      personal_details: personalDetails,
      address,
      category_code: categoryCode,
      category_data: categoryData,
      documents,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localRegistrations.push(registrationRecord);

    // Attempt to persist to Supabase if live
    try {
      await supabaseAdmin.from('contestants').upsert({
        user_id: userId,
        date_of_birth: personalDetails.dateOfBirth,
        gender: personalDetails.gender,
        address_line1: address.addressLine1,
        address_line2: address.addressLine2,
        city: address.city,
        district_id: districtId,
        pincode: address.pincode,
        guardian_name: personalDetails.guardianName,
        guardian_phone: personalDetails.guardianPhone,
      });

      await supabaseAdmin.from('registrations').insert({
        contestant_id: userId,
        competition_id: competitionId,
        district_id: districtId,
        contestant_code: formattedCode,
        status: 'PENDING_VERIFICATION',
        category_data: categoryData,
      });
    } catch {
      // In-memory record preserved
    }

    // Queue welcome notification in outbox
    const notificationJob = {
      recipient: personalDetails.phone,
      channel: 'SMS',
      template_code: 'REGISTRATION_SUBMITTED',
      payload: {
        contestantName: personalDetails.fullName,
        contestantCode: formattedCode,
        category: categoryCode,
      },
      status: 'PENDING',
      created_at: new Date().toISOString(),
    };

    try {
      await supabaseAdmin.from('notification_jobs').insert(notificationJob);
    } catch {
      // Outbox handled in worker
    }

    return res.status(201).json({
      success: true,
      data: {
        registrationId: registrationRecord.id,
        contestantCode: formattedCode,
        status: 'PENDING_VERIFICATION',
        message: 'Registration submitted successfully. Pending verification by District Coordinator.',
      },
    });
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'REGISTRATION_FAILED', message: err.message },
    });
  }
});

// GET /api/v1/registrations - Filtered & district-scoped for District Coordinator & Admin
registrationsRouter.get(
  '/',
  authGuard,
  requireRole('DISTRICT_COORD', 'ASST_COORD', 'CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { district_id, status } = req.query;
    const user = req.user!;

    // District Coordinator isolation: if not Central/Super Admin, force filter to assigned districts
    const isCentral = user.roles.includes('SUPER_ADMIN') || user.roles.includes('CENTRAL_ADMIN');
    let effectiveDistrictId = district_id as string | undefined;

    if (!isCentral) {
      if (effectiveDistrictId && !user.assignedDistricts.includes(effectiveDistrictId)) {
        return res.status(403).json({
          success: false,
          error: { code: 'FORBIDDEN_DISTRICT', message: 'Unauthorized for requested district' },
        });
      }
      if (!effectiveDistrictId) {
        effectiveDistrictId = user.assignedDistricts[0];
      }
    }

    let results = [...localRegistrations];
    if (effectiveDistrictId) {
      results = results.filter((r) => r.district_id === effectiveDistrictId);
    }
    if (status) {
      results = results.filter((r) => r.status === status);
    }

    return res.status(200).json({
      success: true,
      data: results,
      total: results.length,
    });
  }
);

// PATCH /api/v1/registrations/:id/status - Approve, Reject or Request Correction
registrationsRouter.patch(
  '/:id/status',
  authGuard,
  requireRole('DISTRICT_COORD', 'CENTRAL_ADMIN', 'SUPER_ADMIN'),
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status, reason } = req.body;

    if (!['APPROVED', 'REJECTED', 'NEEDS_CORRECTION'].includes(status)) {
      return res.status(400).json({
        success: false,
        error: { message: 'Invalid status. Allowed: APPROVED, REJECTED, NEEDS_CORRECTION' },
      });
    }

    if (status === 'REJECTED' && !reason) {
      return res.status(400).json({
        success: false,
        error: { message: 'Reason is mandatory when rejecting a registration' },
      });
    }

    const reg = localRegistrations.find((r) => r.id === id || r.contestant_code === id);
    if (!reg) {
      return res.status(404).json({ success: false, error: { message: 'Registration not found' } });
    }

    reg.status = status;
    reg.rejection_reason = reason || null;
    reg.verified_by = req.user?.id;
    reg.verified_at = new Date().toISOString();

    return res.status(200).json({
      success: true,
      data: {
        registrationId: reg.id,
        contestantCode: reg.contestant_code,
        status: reg.status,
        verifiedAt: reg.verified_at,
      },
    });
  }
);

