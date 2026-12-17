import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { z } from 'zod';
import { db } from '@/lib/server/db';
import { handleApiError } from '@/lib/server/auth';

const bootstrapSchema = z.object({
  email: z.string().email(),
  fullName: z.string().min(2).max(120),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .regex(/[A-Z]/, 'Include at least one uppercase letter')
    .regex(/[0-9]/, 'Include at least one number'),
  bootstrapToken: z.string().optional(),
});

export async function GET() {
  try {
    const exists = await db.hasAnySuperAdmin();
    return NextResponse.json({ success: true, superAdminExists: exists });
  } catch (err) {
    return handleApiError(err, 'Failed to check bootstrap state');
  }
}

/**
 * One-time Super Admin account bootstrap endpoint.
 * Permanently locks itself once at least one active SUPER_ADMIN exists.
 * In production, requires SUPER_ADMIN_BOOTSTRAP_TOKEN env var.
 */
export async function POST(req: NextRequest) {
  try {
    const exists = await db.hasAnySuperAdmin();
    if (exists) {
      return NextResponse.json(
        { success: false, error: 'Super Admin already exists. Bootstrap is permanently disabled.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsed = bootstrapSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid bootstrap payload' },
        { status: 400 }
      );
    }

    const envToken = process.env.SUPER_ADMIN_BOOTSTRAP_TOKEN;
    if (process.env.NODE_ENV === 'production') {
      if (!envToken || envToken.length < 16) {
        return NextResponse.json(
          {
            success: false,
            error: 'SUPER_ADMIN_BOOTSTRAP_TOKEN (16+ chars) must be configured in production to bootstrap Super Admin.',
          },
          { status: 503 }
        );
      }
      const provided = parsed.data.bootstrapToken || '';
      const a = Buffer.from(envToken);
      const b = Buffer.from(provided);
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json(
          { success: false, error: 'Invalid bootstrap token.' },
          { status: 401 }
        );
      }
    }

    const created = await db.createOrBootstrapAdmin({
      email: parsed.data.email,
      fullName: parsed.data.fullName,
      password: parsed.data.password,
      role: 'SUPER_ADMIN',
    });

    await db.logAudit({
      actorId: created.id,
      actorRole: 'SUPER_ADMIN',
      action: 'SUPER_ADMIN_BOOTSTRAPPED',
      entityType: 'USER',
      entityId: created.id,
      details: { email: created.email },
    });

    return NextResponse.json({
      success: true,
      message: 'Super Admin account created successfully. You may now sign in.',
      user: { id: created.id, email: created.email, fullName: created.fullName, role: created.role },
    });
  } catch (err) {
    return handleApiError(err, 'Super Admin bootstrap failed');
  }
}
