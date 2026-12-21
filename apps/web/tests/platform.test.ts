import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeTotpCode,
  generateTotpSecret,
  hashPassword,
  sanitizeCsvCell,
  sanitizeRichText,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
  verifyTotpCode,
} from '../lib/server/crypto';
import { canAccessDistrict, canAccessEvent, hasAdminPermission, isSuperAdmin } from '../lib/server/auth';
import { db } from '../lib/server/db';
import { dbCms } from '../lib/server/db-cms';
import { dbCommerce } from '../lib/server/db-commerce';
import { DatabaseConfigurationError, assertDatabaseReady } from '../lib/server/store';
import { DEFAULT_DISTRICT_ADMIN_PERMISSIONS, type UserAccount } from '../lib/types';

test('Crypto: scrypt password hashing & verification', () => {
  const hash = hashPassword('ThezarSecurePass!2026');
  assert.equal(verifyPassword('ThezarSecurePass!2026', hash), true);
  assert.equal(verifyPassword('WrongPassword', hash), false);
});

test('Crypto: TOTP MFA generation & verification', () => {
  const secret = generateTotpSecret();
  const code = computeTotpCode(secret);
  assert.match(code, /^\d{6}$/);
  assert.equal(verifyTotpCode(secret, code), true);
  assert.equal(verifyTotpCode(secret, '000000'), false);
});

test('Crypto: session token signing & tampering detection', () => {
  const { token } = signSessionToken({
    userId: 'user-1',
    fullName: 'Test Admin',
    phone: '',
    email: 'admin@thezarevents.com',
    role: 'DISTRICT_ADMIN',
    tokenVersion: 1,
  });
  const parsed = verifySessionToken(token);
  assert.equal(parsed?.userId, 'user-1');
  assert.equal(parsed?.role, 'DISTRICT_ADMIN');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifySessionToken(tampered), null);
});

test('Security Sanitizers: CSV formula injection & CMS XSS prevention', () => {
  assert.equal(sanitizeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
  assert.equal(sanitizeCsvCell('+12345'), '"\'+12345"');
  assert.equal(sanitizeCsvCell('Normal Name'), '"Normal Name"');

  const dirtyHtml = '<p>Hello</p><script>alert(1)</script><img src=x onerror="evil()" />';
  const cleanHtml = sanitizeRichText(dirtyHtml);
  assert.equal(cleanHtml.includes('<script>'), false);
  assert.equal(cleanHtml.includes('onerror'), false);
  assert.equal(cleanHtml.includes('<p>Hello</p>'), true);
});

test('RBAC: 3 roles, district scoping, and granular permissions', () => {
  const districtAdmin: UserAccount = {
    id: 'da-1',
    fullName: 'District Admin',
    phone: '',
    email: 'da@thezar.test',
    role: 'DISTRICT_ADMIN',
    phoneVerified: false,
    isActive: true,
    tokenVersion: 1,
    districtIds: ['dist-tut'],
    eventIds: [],
    permissions: { ...DEFAULT_DISTRICT_ADMIN_PERMISSIONS, canPublishDirectly: false },
    createdAt: new Date().toISOString(),
  };

  assert.equal(canAccessDistrict(districtAdmin, 'dist-tut'), true);
  assert.equal(canAccessDistrict(districtAdmin, 'dist-che'), false);
  assert.equal(hasAdminPermission(districtAdmin, 'canPublishDirectly'), false);
  assert.equal(hasAdminPermission(districtAdmin, 'canScanTickets'), true);
  assert.equal(
    canAccessEvent(districtAdmin, { id: 'e1', districtId: 'dist-che', districtIds: ['dist-che'] }),
    false
  );
  assert.equal(
    canAccessEvent(districtAdmin, { id: 'e2', districtId: 'dist-tut', districtIds: ['dist-tut'] }),
    true
  );
});

test('Production Guard: refuses silent local fallback when NODE_ENV=production without Supabase', () => {
  const prevEnv = process.env.NODE_ENV;
  const prevUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  try {
    (process.env as any).NODE_ENV = 'production';
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    assert.throws(() => assertDatabaseReady(), DatabaseConfigurationError);
  } finally {
    (process.env as any).NODE_ENV = prevEnv;
    if (prevUrl) process.env.NEXT_PUBLIC_SUPABASE_URL = prevUrl;
  }
});

test('Cake Thiruvila Migration: preserves ₹100 fee, Kovilpatti/Thoothukudi, categories & microsite', async () => {
  const { event } = await db.getEventBySlugOrRedirect('cake-thiruvila', false);
  assert.ok(event);
  assert.equal(event.name, 'Cake Thiruvila');
  assert.equal(event.registrationFeePaise, 10000);

  const cats = await db.listEventCategories(event.id, false);
  assert.equal(cats.length, 4);

  const ticketTypes = await dbCommerce.listTicketTypes(event.id, false);
  assert.ok(ticketTypes.length >= 1);
  assert.equal(ticketTypes[0].pricePaise, 10000);
});

test('End-to-End Multi-Event, Ticketing Inventory, Check-in & Duplicate Prevention', async () => {
  const fixturePath = path.join(process.cwd(), '.thezar-dev-fixture.json');
  const hadFixture = fs.existsSync(fixturePath);
  const originalFixture = hadFixture ? fs.readFileSync(fixturePath, 'utf8') : null;

  try {
  // 1. Create a new event with limited ticket inventory (2 tickets)
  const slug = `womens-meetup-${Date.now()}`;
  const evt = await db.upsertEvent({
    name: "Women's Leadership Meetup",
    slug,
    code: 'WLM',
    description: 'Empowering women entrepreneurs across Tirunelveli.',
    registrationFeePaise: 25000, // ₹250
    isFree: false,
    lifecycleStatus: 'PUBLISHED',
    registrationAvailability: 'OPEN',
    visibility: 'PUBLIC',
  });

  const tt = await dbCommerce.upsertTicketType({
    eventId: evt.id,
    name: 'Standard Meetup Pass',
    pricePaise: 25000,
    totalQuantity: 2,
    minPerOrder: 1,
    maxPerOrder: 2,
  });

  // 2. Participant registers and reserves 2 tickets
  const participant = await db.upsertParticipantByPhone({
    phone: '9876543210',
    fullName: 'Anitha Sundaram',
    email: 'anitha@example.com',
  });

  const order1 = await dbCommerce.createTicketOrderWithReservation({
    eventId: evt.id,
    userId: participant.id,
    items: [{ ticketTypeId: tt.id, quantity: 2 }],
  });
  assert.equal(order1.reserved, true);
  assert.equal(order1.order.totalPaise, 50000);

  // 3. Concurrent / second buyer cannot oversell remaining 0 inventory
  const order2 = await dbCommerce.createTicketOrderWithReservation({
    eventId: evt.id,
    userId: 'other-user',
    items: [{ ticketTypeId: tt.id, quantity: 1 }],
  });
  assert.equal(order2.reserved, false);

  // 4. Confirm order & issue tickets
  const issued = await dbCommerce.issueTicketsForOrderOrRegistration({
    eventId: evt.id,
    ticketOrder: order1.order,
    userId: participant.id,
    attendeeName: participant.fullName,
  });
  assert.equal(issued.tickets.length, 2);

  // 5. QR Check-in succeeds once, prevents duplicate check-in, and rejects wrong event
  const wrongEvtCheck = await dbCommerce.verifyAndCheckIn({
    eventId: 'wrong-event-id',
    passToken: issued.tickets[0].passToken,
    checkIn: true,
    actorId: 'admin-1',
  });
  assert.equal(wrongEvtCheck.status, 'WRONG_EVENT');

  const firstCheck = await dbCommerce.verifyAndCheckIn({
    eventId: evt.id,
    passToken: issued.tickets[0].passToken,
    checkIn: true,
    actorId: 'admin-1',
  });
  assert.equal(firstCheck.success, true);
  assert.equal(firstCheck.status, 'SUCCESSFULLY_CHECKED_IN');

  const dupCheck = await dbCommerce.verifyAndCheckIn({
    eventId: evt.id,
    passToken: issued.tickets[0].passToken,
    checkIn: true,
    actorId: 'admin-1',
  });
  assert.equal(dupCheck.success, false);
  assert.equal(dupCheck.status, 'ALREADY_CHECKED_IN');

  const attList = await dbCommerce.listAttendance({ eventId: evt.id });
  assert.ok(attList.some((a) => a.ticketId === issued.tickets[0].id));
  } finally {
    if (hadFixture && originalFixture !== null) {
      fs.writeFileSync(fixturePath, originalFixture, 'utf8');
    } else if (!hadFixture && fs.existsSync(fixturePath)) {
      fs.unlinkSync(fixturePath);
    }
  }
});

test('Dynamic CMS, Hero Banners, Gallery Albums, Media Usage Guard & RBAC Boundaries', async () => {
  const fixturePath = path.join(process.cwd(), '.thezar-dev-fixture.json');
  const hadFixture = fs.existsSync(fixturePath);
  const originalFixture = hadFixture ? fs.readFileSync(fixturePath, 'utf8') : null;

  try {
    // Role checks
    assert.equal(isSuperAdmin({ id: 'u1', role: 'PARTICIPANT' } as UserAccount), false);
    assert.equal(isSuperAdmin({ id: 'u2', role: 'DISTRICT_ADMIN' } as UserAccount), false);
    assert.equal(isSuperAdmin({ id: 'u3', role: 'SUPER_ADMIN' } as UserAccount), true);

    // Hero banner + settings CRUD
    const banner = await dbCms.upsertHeroBanner(
      {
        title: 'Test Dynamic Banner',
        subtitle: 'Live CMS Test',
        desktopImageUrl: '/uploads/test-banner.jpg',
        ctaLabel: 'Explore',
        ctaHref: '/events',
        bannerType: 'BRAND',
        status: 'PUBLISHED',
        isVisible: true,
      },
      'super-1'
    );
    assert.ok(banner.id);

    const updatedSettings = await dbCms.saveHeroSettings({
      autoplayEnabled: true,
      autoplayIntervalMs: 7000,
      showPagination: true,
      showArrows: true,
      pauseOnHover: true,
    });
    assert.equal(updatedSettings.autoplayIntervalMs, 7000);

    // Media usage guard detects active hero banner usage
    const usage = await dbCms.findMediaUsage('/uploads/test-banner.jpg');
    assert.ok(usage.some((u) => u.entityType === 'HERO_BANNER' && u.label === 'Test Dynamic Banner'));

    await dbCms.deleteHeroBanner(banner.id);

    // Single CMS section upsert + SEO metadata + version snapshot
    await dbCms.upsertSingleCmsSection(
      'about',
      'about_hero',
      {
        blockType: 'HERO',
        heading: 'Driven By Test CMS',
        contentJson: { eyebrow: 'TEST EYEBROW' },
        isVisible: true,
        status: 'PUBLISHED',
      },
      'super-1',
      'Automated CMS section test'
    );

    const aboutLoaded = await db.getCmsPageWithSections('about', true);
    assert.ok(aboutLoaded && aboutLoaded.page);
    const updatedHeroSec = aboutLoaded.sections.find((s) => s.internalName === 'about_hero');
    assert.equal(updatedHeroSec?.heading, 'Driven By Test CMS');

    const seoUpdated = await dbCms.updateCmsPageMeta(
      aboutLoaded.page.id,
      { seoTitle: 'Updated About SEO Title', isNoindex: false },
      'super-1'
    );
    assert.equal(seoUpdated?.seoTitle, 'Updated About SEO Title');

    const versions = await dbCms.listAllVersions();
    assert.ok(versions.some((v) => v.changeSummary === 'Automated CMS section test'));

    // Gallery album & image CRUD
    const album = await dbCms.upsertGalleryAlbum(
      { name: 'Test CMS Album', description: 'Integration test album', isPublished: true },
      'super-1'
    );
    assert.equal(album.slug, 'test-cms-album');
    const albums = await dbCms.listGalleryAlbums(false);
    assert.ok(albums.some((a) => a.id === album.id));

    const img = await dbCms.addGalleryImage({
      title: 'Test Stage Capture',
      category: 'Event Highlights',
      imageUrl: '/uploads/test-stage.jpg',
      albumId: album.id,
      isFeatured: true,
      isPublished: true,
    });
    assert.equal(img.albumId, album.id);

    const patchedImg = await dbCms.updateGalleryImage(img.id, { title: 'Updated Stage Capture' });
    assert.equal(patchedImg?.title, 'Updated Stage Capture');

    await dbCms.deleteGalleryImage(img.id);

    // Admin login via username and email
    const testAdmin = await db.createOrBootstrapAdmin({
      email: 'qa-username-test@thezar.test',
      fullName: 'QaAdminUser',
      password: 'QaAdminUser@2026',
      role: 'SUPER_ADMIN',
    });
    assert.equal(testAdmin.fullName, 'QaAdminUser');
    const byUsername = await db.verifyAdminCredentials('QaAdminUser', 'QaAdminUser@2026');
    const byEmail = await db.verifyAdminCredentials('qa-username-test@thezar.test', 'QaAdminUser@2026');
    const wrongPass = await db.verifyAdminCredentials('QaAdminUser', 'WrongPass!1');
    assert.equal(byUsername?.id, testAdmin.id);
    assert.equal(byEmail?.id, testAdmin.id);
    assert.equal(wrongPass, null);

    // Platform category creation derives slug cleanly when omitted
    const createdCat = await db.upsertPlatformCategory({
      name: 'Stalls & Exhibitions',
      tamilName: 'அரங்குகள் மற்றும் கண்காட்சிகள்',
      description: 'Explore stall booking opportunities',
      isActive: true,
    });
    assert.equal(createdCat.slug, 'stalls-exhibitions');
    assert.equal(createdCat.name, 'Stalls & Exhibitions');
  } finally {
    if (hadFixture && originalFixture !== null) {
      fs.writeFileSync(fixturePath, originalFixture, 'utf8');
    } else if (!hadFixture && fs.existsSync(fixturePath)) {
      fs.unlinkSync(fixturePath);
    }
  }
});
