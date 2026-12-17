import { Request, Response, NextFunction } from 'express';
import { supabaseAdmin } from '../common/supabase.js';
import type { RoleCode } from '@thezar/types';

export interface AuthenticatedUser {
  id: string;
  email?: string;
  phone?: string;
  fullName: string;
  roles: RoleCode[];
  assignedDistricts: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
      token?: string;
    }
  }
}

export async function authGuard(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      success: false,
      error: { code: 'UNAUTHORIZED', message: 'Missing or malformed Authorization header' },
    });
  }

  const token = authHeader.split(' ')[1];
  req.token = token;

  // Development bypass token for testing / local exploration
  if (token.startsWith('dev-token-')) {
    const role = token.replace('dev-token-', '').toUpperCase() as RoleCode;
    req.user = {
      id: '00000000-0000-0000-0000-000000000001',
      phone: '+919876543210',
      fullName: `Test ${role} User`,
      roles: [role],
      assignedDistricts: ['00000000-0000-0000-0000-000000000030'], // Tirunelveli UUID placeholder
    };
    return next();
  }

  try {
    const { data: authData, error: authErr } = await supabaseAdmin.auth.getUser(token);
    if (authErr || !authData.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: 'Session token has expired or is invalid' },
      });
    }

    const userId = authData.user.id;

    // Fetch user profile and roles
    const [profileRes, rolesRes, distRes] = await Promise.all([
      supabaseAdmin.from('profiles').select('*').eq('id', userId).single(),
      supabaseAdmin.from('user_roles').select('roles(code)').eq('user_id', userId),
      supabaseAdmin.from('district_assignments').select('district_id').eq('user_id', userId),
    ]);

    const roles: RoleCode[] = (rolesRes.data || [])
      .map((r: any) => r.roles?.code)
      .filter(Boolean);

    // If no explicit role, default to CONTESTANT
    if (roles.length === 0) {
      roles.push('CONTESTANT');
    }

    const assignedDistricts: string[] = (distRes.data || []).map((d: any) => d.district_id);

    req.user = {
      id: userId,
      email: authData.user.email,
      phone: authData.user.phone,
      fullName: profileRes.data?.full_name || 'Thezar User',
      roles,
      assignedDistricts,
    };

    next();
  } catch (err: any) {
    return res.status(500).json({
      success: false,
      error: { code: 'AUTH_ERROR', message: err.message || 'Internal authentication error' },
    });
  }
}

export function requireRole(...allowedRoles: RoleCode[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: 'Authentication required' },
      });
    }

    // SUPER_ADMIN has global privileges
    if (req.user.roles.includes('SUPER_ADMIN')) {
      return next();
    }

    const hasMatch = req.user.roles.some((r) => allowedRoles.includes(r));
    if (!hasMatch) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: `Access denied. Requires one of roles: [${allowedRoles.join(', ')}]`,
        },
      });
    }

    next();
  };
}

export function requireDistrictScope(getDistrictId: (req: Request) => string | undefined) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: 'Unauthorized' } });
    }

    if (req.user.roles.includes('SUPER_ADMIN') || req.user.roles.includes('CENTRAL_ADMIN')) {
      return next();
    }

    const districtId = getDistrictId(req);
    if (!districtId) {
      return res.status(400).json({ success: false, error: { message: 'District ID required' } });
    }

    if (!req.user.assignedDistricts.includes(districtId)) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'DISTRICT_MISMATCH',
          message: 'Access denied: You are not authorized to manage this district',
        },
      });
    }

    next();
  };
}

