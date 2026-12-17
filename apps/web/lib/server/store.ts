import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { createInitialPlatformState, type PlatformStoreState } from './seed-data';
import { isSupabaseConfigured } from './supabase-db';
import { generateOpaquePassToken } from './crypto';
import type { AuditLog, EventPass, EventRegistration } from '../types';

export class DatabaseConfigurationError extends Error {
  statusCode = 503;
  constructor(
    message = 'Persistent database (Supabase PostgreSQL) is not configured for production. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.'
  ) {
    super(message);
    this.name = 'DatabaseConfigurationError';
  }
}

export function isProductionWithoutDb(): boolean {
  return process.env.NODE_ENV === 'production' && !isSupabaseConfigured();
}

export function assertDatabaseReady(): void {
  if (isProductionWithoutDb()) {
    throw new DatabaseConfigurationError();
  }
}

const DEV_FIXTURE_FILE = path.join(process.cwd(), '.thezar-dev-fixture.json');
const LEGACY_STORE_FILE = path.join(process.cwd(), '.thezar-store.json');

function readDevFixture(): PlatformStoreState {
  assertDatabaseReady();

  try {
    if (fs.existsSync(DEV_FIXTURE_FILE)) {
      const raw = fs.readFileSync(DEV_FIXTURE_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PlatformStoreState>;
      const base = createInitialPlatformState();
      const existingSlugs = new Set((parsed.cmsPages || []).map((p) => p.slug));
      const mergedCmsPages = [
        ...(parsed.cmsPages || []),
        ...base.cmsPages.filter((p) => !existingSlugs.has(p.slug)),
      ];
      const existingSectionKeys = new Set(
        (parsed.cmsSections || []).map((s) => `${s.pageId}:${s.internalName}`)
      );
      const mergedCmsSections = [
        ...(parsed.cmsSections || []),
        ...base.cmsSections.filter((s) => !existingSectionKeys.has(`${s.pageId}:${s.internalName}`)),
      ];
      return {
        ...base,
        ...parsed,
        siteSettings: { ...base.siteSettings, ...(parsed.siteSettings || {}) },
        heroSettings: { ...base.heroSettings, ...(parsed.heroSettings || {}) },
        heroBanners: parsed.heroBanners?.length ? parsed.heroBanners : base.heroBanners,
        galleryAlbums: parsed.galleryAlbums?.length ? parsed.galleryAlbums : base.galleryAlbums,
        cmsPages: mergedCmsPages,
        cmsSections: mergedCmsSections,
      };
    }
  } catch (err) {
    console.error('[THEZAR DevFixture] Failed to read fixture, re-seeding:', err);
  }

  const initial = createInitialPlatformState();

  // Migrate any existing local legacy .thezar-store.json records safely in dev mode
  try {
    if (fs.existsSync(LEGACY_STORE_FILE)) {
      const legacyRaw = fs.readFileSync(LEGACY_STORE_FILE, 'utf8');
      const legacy = JSON.parse(legacyRaw) as any;
      if (Array.isArray(legacy.registrations) && legacy.registrations.length > 0) {
        initial.registrations = legacy.registrations;
      }
      if (Array.isArray(legacy.paymentOrders) && legacy.paymentOrders.length > 0) {
        initial.paymentOrders = legacy.paymentOrders;
      }
      if (Array.isArray(legacy.payments) && legacy.payments.length > 0) {
        initial.payments = legacy.payments;
      }
      if (Array.isArray(legacy.passes) && legacy.passes.length > 0) {
        initial.passes = legacy.passes;
      }
      if (Array.isArray(legacy.attendance) && legacy.attendance.length > 0) {
        initial.attendance = legacy.attendance;
      }
      if (Array.isArray(legacy.users) && legacy.users.length > 0) {
        initial.users = legacy.users.map((u: any) => ({
          ...u,
          isActive: u.isActive !== false,
          tokenVersion: u.tokenVersion || 1,
        }));
      }
      if (typeof legacy.regCounter === 'number') {
        initial.regCounters.CT = legacy.regCounter;
      }
    }
  } catch (err) {
    console.warn('[THEZAR DevFixture] Legacy store migration skipped:', err);
  }

  writeDevFixture(initial);
  return initial;
}

function writeDevFixture(state: PlatformStoreState): void {
  assertDatabaseReady();
  try {
    fs.writeFileSync(DEV_FIXTURE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.error('[THEZAR DevFixture] Failed to persist dev fixture:', err);
  }
}

export function getDevStore(): PlatformStoreState {
  return readDevFixture();
}

export function updateDevStore(mutator: (data: PlatformStoreState) => void): PlatformStoreState {
  const data = readDevFixture();
  mutator(data);
  writeDevFixture(data);
  return data;
}

export function generateNextDevRegistrationCode(data: PlatformStoreState, eventCode: string): string {
  const code = (eventCode || 'EVT').toUpperCase();
  const next = (data.regCounters[code] || 0) + 1;
  data.regCounters[code] = next;
  return `THZ-${code}-${String(next).padStart(6, '0')}`;
}

export function issuePassForRegistrationInDev(
  data: PlatformStoreState,
  registration: EventRegistration
): EventPass {
  const existing = data.passes.find((p) => p.registrationId === registration.id);
  if (existing) return existing;

  const pass: EventPass = {
    id: crypto.randomUUID(),
    registrationId: registration.id,
    registrationCode: registration.registrationCode,
    eventId: registration.eventId,
    userId: registration.userId,
    passToken: generateOpaquePassToken(),
    status: 'ACTIVE',
    issuedAt: new Date().toISOString(),
  };
  data.passes.push(pass);
  return pass;
}

export function appendDevAuditLog(
  data: PlatformStoreState,
  entry: Omit<AuditLog, 'id' | 'createdAt'>
): void {
  data.auditLogs.unshift({
    id: crypto.randomUUID(),
    ...entry,
    createdAt: new Date().toISOString(),
  });
}

// Re-export isSupabaseConfigured for convenience
export { isSupabaseConfigured };
