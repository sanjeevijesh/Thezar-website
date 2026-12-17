'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle, ArrowRight, ArrowLeft, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { District, PlatformCategory } from '@/lib/types';

export function EventWizardEditor({ eventId }: { eventId?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [districts, setDistricts] = useState<District[]>([]);
  const [platformCats, setPlatformCats] = useState<PlatformCategory[]>([]);
  const [canPublishDirectly, setCanPublishDirectly] = useState(false);

  const [form, setForm] = useState({
    name: '',
    tamilName: '',
    slug: '',
    code: '',
    platformCategoryId: '',
    eventType: 'Community Event',
    tagline: '',
    shortDescription: '',
    description: '',
    organizerName: 'THEZAR',
    organizerPhone: '+91 99447 04699',
    organizerEmail: 'thezarevents@gmail.com',
    districtId: '',
    venueName: '',
    venueAddress: '',
    googleMapsUrl: '',
    isFeatured: false,
    visibility: 'PUBLIC' as 'PUBLIC' | 'UNLISTED' | 'PRIVATE',
    eventDate: '',
    eventEndDate: '',
    eventStartTime: '',
    eventEndTime: '',
    dateTba: true,
    timezone: 'Asia/Kolkata',
    desktopBannerUrl: '/hero-stage.jpg',
    mobileBannerUrl: '/hero-stage.jpg',
    thumbnailUrl: '/hero-stage.jpg',
    promoVideoUrl: '',
    accentColor: '#E9B44C',
    registrationEnabled: true,
    maxCapacity: '',
    allowIndividual: true,
    allowTeam: false,
    requiresApproval: false,
    waitlistEnabled: false,
    eligibilitySummary: '',
    rulesSummary: '',
    isFree: false,
    feeRupees: '0',
    announcementBarText: '',
    lifecycleStatus: 'DRAFT' as any,
    registrationAvailability: 'OPEN' as any,
    seoTitle: '',
    seoDescription: '',
    highlights: [{ title: '', description: '' }],
  });

  const [initialTicket, setInitialTicket] = useState({
    name: 'General Admission',
    priceRupees: '0',
    totalQuantity: '200',
    isRefundable: false,
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/session').then((r) => r.json()),
      fetch('/api/districts?scope=admin').then((r) => r.json()),
      fetch('/api/categories').then((r) => r.json()),
      eventId ? fetch('/api/events?scope=admin').then((r) => r.json()) : Promise.resolve(null),
    ])
      .then(([sess, dData, cData, eData]) => {
        if (sess?.user) {
          setCanPublishDirectly(
            sess.user.role === 'SUPER_ADMIN' || Boolean(sess.user.permissions?.canPublishDirectly)
          );
        }
        if (dData?.districts) setDistricts(dData.districts);
        if (cData?.platformCategories) setPlatformCats(cData.platformCategories);
        if (eventId && eData?.events) {
          const evt = eData.events.find((x: any) => x.id === eventId);
          if (evt) {
            setForm({
              name: evt.name || '',
              tamilName: evt.tamilName || '',
              slug: evt.slug || '',
              code: evt.code || '',
              platformCategoryId: evt.platformCategoryId || '',
              eventType: evt.eventType || 'Community Event',
              tagline: evt.tagline || '',
              shortDescription: evt.shortDescription || '',
              description: evt.description || '',
              organizerName: evt.organizerName || 'THEZAR',
              organizerPhone: evt.organizerPhone || '+91 99447 04699',
              organizerEmail: evt.organizerEmail || 'thezarevents@gmail.com',
              districtId: evt.districtId || '',
              venueName: evt.venueName || '',
              venueAddress: evt.venueAddress || '',
              googleMapsUrl: evt.googleMapsUrl || '',
              isFeatured: Boolean(evt.isFeatured),
              visibility: evt.visibility || 'PUBLIC',
              eventDate: evt.eventDate || '',
              eventEndDate: evt.eventEndDate || '',
              eventStartTime: evt.eventStartTime || '',
              eventEndTime: evt.eventEndTime || '',
              dateTba: Boolean(evt.dateTba),
              timezone: evt.timezone || 'Asia/Kolkata',
              desktopBannerUrl: evt.desktopBannerUrl || evt.coverImageUrl || '/hero-stage.jpg',
              mobileBannerUrl: evt.mobileBannerUrl || evt.coverImageUrl || '/hero-stage.jpg',
              thumbnailUrl: evt.thumbnailUrl || evt.coverImageUrl || '/hero-stage.jpg',
              promoVideoUrl: evt.promoVideoUrl || '',
              accentColor: evt.accentColor || '#E9B44C',
              registrationEnabled: evt.registrationEnabled !== false,
              maxCapacity: evt.maxCapacity ? String(evt.maxCapacity) : '',
              allowIndividual: evt.allowIndividual !== false,
              allowTeam: Boolean(evt.allowTeam),
              requiresApproval: Boolean(evt.requiresApproval),
              waitlistEnabled: Boolean(evt.waitlistEnabled),
              eligibilitySummary: evt.eligibilitySummary || '',
              rulesSummary: evt.rulesSummary || '',
              isFree: Boolean(evt.isFree),
              feeRupees: String(Math.round((evt.registrationFeePaise || 0) / 100)),
              announcementBarText: evt.announcementBarText || '',
              lifecycleStatus: evt.lifecycleStatus || 'DRAFT',
              registrationAvailability: evt.registrationAvailability || 'OPEN',
              seoTitle: evt.seoTitle || '',
              seoDescription: evt.seoDescription || '',
              highlights:
                Array.isArray(evt.highlights) && evt.highlights.length > 0
                  ? evt.highlights
                  : [{ title: '', description: '' }],
            });
          }
        }
      })
      .finally(() => setLoading(false));
  }, [eventId]);

  const handleSave = async (targetLifecycle?: string) => {
    setError(null);
    setNotice(null);
    if (!form.name.trim() || !form.slug.trim() || !form.code.trim()) {
      setError('Event Name, URL Slug, and Event Code are required.');
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      const feePaise = form.isFree ? 0 : Math.round(Number(form.feeRupees || 0) * 100);
      const payload = {
        ...(eventId ? { id: eventId, eventId } : {}),
        name: form.name,
        tamilName: form.tamilName || null,
        slug: form.slug.toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
        code: form.code.toUpperCase(),
        platformCategoryId: form.platformCategoryId || null,
        eventType: form.eventType,
        tagline: form.tagline || null,
        shortDescription: form.shortDescription || null,
        description: form.description,
        organizerName: form.organizerName,
        organizerPhone: form.organizerPhone,
        organizerEmail: form.organizerEmail,
        districtId: form.districtId || null,
        venueName: form.venueName || null,
        venueAddress: form.venueAddress || null,
        googleMapsUrl: form.googleMapsUrl || null,
        isFeatured: form.isFeatured,
        visibility: form.visibility,
        eventDate: form.dateTba ? null : form.eventDate || null,
        eventEndDate: form.dateTba ? null : form.eventEndDate || null,
        eventStartTime: form.eventStartTime || null,
        eventEndTime: form.eventEndTime || null,
        dateTba: form.dateTba,
        timezone: form.timezone || 'Asia/Kolkata',
        coverImageUrl: form.desktopBannerUrl,
        desktopBannerUrl: form.desktopBannerUrl,
        mobileBannerUrl: form.mobileBannerUrl,
        thumbnailUrl: form.thumbnailUrl,
        promoVideoUrl: form.promoVideoUrl || null,
        accentColor: form.accentColor,
        registrationEnabled: form.registrationEnabled,
        maxCapacity: form.maxCapacity ? Number(form.maxCapacity) : null,
        allowIndividual: form.allowIndividual,
        allowTeam: form.allowTeam,
        requiresApproval: form.requiresApproval,
        waitlistEnabled: form.waitlistEnabled,
        eligibilitySummary: form.eligibilitySummary || null,
        rulesSummary: form.rulesSummary || null,
        isFree: form.isFree,
        registrationFeePaise: feePaise,
        announcementBarText: form.announcementBarText || null,
        lifecycleStatus: targetLifecycle || form.lifecycleStatus,
        registrationAvailability: form.registrationAvailability,
        seoTitle: form.seoTitle || form.name,
        seoDescription: form.seoDescription || form.shortDescription || form.description,
        highlights: form.highlights.filter((h) => h.title.trim()),
        ...(!eventId
          ? {
              ticketTypes: [
                {
                  name: initialTicket.name || 'General Admission',
                  pricePaise: form.isFree ? 0 : Math.round(Number(initialTicket.priceRupees || form.feeRupees || 0) * 100),
                  totalQuantity: Number(initialTicket.totalQuantity || 200),
                  isRefundable: initialTicket.isRefundable,
                },
              ],
            }
          : {}),
      };

      const res = await fetch('/api/events', {
        method: eventId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.error || 'Failed to save event.');
      } else {
        setNotice(`Event saved! Status: ${data.event.lifecycleStatus}`);
        if (!eventId) {
          router.push(`/admin/events/${data.event.id}/edit`);
        }
      }
    } catch {
      setError('Network error saving event.');
    } finally {
      setSaving(false);
    }
  };

  const STEPS = [
    '1. Basic Info',
    '2. Date & Schedule',
    '3. Branding & Media',
    '4. Registration',
    '5. Ticketing',
    '6. Highlights & SEO',
    '7. Preview & Publish',
  ];

  return (
    <AdminShell>
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              EVENT CREATION &amp; CONFIGURATION WIZARD
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              {eventId ? `Edit: ${form.name || 'Event'}` : 'Create New Event'}
            </h1>
          </div>
          <Link href="/admin/events" className="text-xs font-semibold text-[#292929] hover:text-[#805A12] hover:underline">
            Back to Events
          </Link>
        </div>

        {/* 7-Step Wizard Pills */}
        <div className="flex flex-wrap gap-1.5">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx + 1)}
              className={`px-3.5 py-2 rounded-[8px] text-xs font-semibold border cursor-pointer transition-colors ${
                step === idx + 1
                  ? 'bg-[#292929] text-white border-[#292929]'
                  : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#CBD5E1] hover:text-[#171717]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-64 rounded-[12px] bg-white border border-[#E2E8F0] animate-pulse" />
        ) : (
          <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-6">
            {error && (
              <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {notice && (
              <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{notice}</span>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 1 — Basic Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Event Title *</label>
                    <input
                      value={form.name}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((f) => ({
                          ...f,
                          name: val,
                          slug: eventId ? f.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
                        }));
                      }}
                      placeholder="e.g. Women's Leadership Meetup"
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Tamil Title</label>
                    <input
                      value={form.tamilName}
                      onChange={(e) => setForm({ ...form, tamilName: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">URL Slug * (/events/...)</label>
                    <input
                      value={form.slug}
                      onChange={(e) => setForm({ ...form, slug: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Event Code * (for Reg IDs)</label>
                    <input
                      value={form.code}
                      onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                      placeholder="e.g. WLM"
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono uppercase"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Platform Category</label>
                    <select
                      value={form.platformCategoryId}
                      onChange={(e) => setForm({ ...form, platformCategoryId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
                    >
                      <option value="">Select Category</option>
                      {platformCats.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Primary District</label>
                    <select
                      value={form.districtId}
                      onChange={(e) => setForm({ ...form, districtId: e.target.value })}
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
                    >
                      <option value="">Select District</option>
                      {districts.map((d) => (
                        <option key={d.id} value={d.id}>{d.name} ({d.code})</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Venue Name</label>
                    <input
                      value={form.venueName}
                      onChange={(e) => setForm({ ...form, venueName: e.target.value })}
                      placeholder="Leave blank for To Be Announced"
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Event Type</label>
                    <input
                      value={form.eventType}
                      onChange={(e) => setForm({ ...form, eventType: e.target.value })}
                      placeholder="e.g. Workshop, Meetup, Festival"
                      className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Short Tagline / Summary</label>
                  <input
                    value={form.shortDescription}
                    onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Detailed Description *</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                  />
                </div>
                <div className="flex flex-wrap gap-6 text-sm">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-[#171717]">
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                      className="accent-[#292929]"
                    />
                    <span>Featured Event on Homepage</span>
                  </label>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 2 — Date &amp; Schedule ({form.timezone})</h2>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer text-[#171717]">
                  <input
                    type="checkbox"
                    checked={form.dateTba}
                    onChange={(e) => setForm({ ...form, dateTba: e.target.checked })}
                    className="accent-[#292929]"
                  />
                  <span>Date To Be Announced (TBA)</span>
                </label>
                {!form.dateTba && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#171717]">Start Date</label>
                      <input type="date" value={form.eventDate} onChange={(e) => setForm({ ...form, eventDate: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#171717]">End Date</label>
                      <input type="date" value={form.eventEndDate} onChange={(e) => setForm({ ...form, eventEndDate: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#171717]">Start Time</label>
                      <input type="time" value={form.eventStartTime} onChange={(e) => setForm({ ...form, eventStartTime: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#171717]">End Time</label>
                      <input type="time" value={form.eventEndTime} onChange={(e) => setForm({ ...form, eventEndTime: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                    </div>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 3 — Branding &amp; Media</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Desktop Banner / Poster URL</label>
                    <input value={form.desktopBannerUrl} onChange={(e) => setForm({ ...form, desktopBannerUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Mobile Banner URL</label>
                    <input value={form.mobileBannerUrl} onChange={(e) => setForm({ ...form, mobileBannerUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Event Thumbnail URL</label>
                    <input value={form.thumbnailUrl} onChange={(e) => setForm({ ...form, thumbnailUrl: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Event Accent Color</label>
                    <input type="color" value={form.accentColor} onChange={(e) => setForm({ ...form, accentColor: e.target.value })} className="h-10 w-24 rounded-[8px] border border-[#E2E8F0]" />
                  </div>
                </div>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 4 — Registration Configuration</h2>
                <div className="flex flex-wrap gap-6 text-sm text-[#171717]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.registrationEnabled} onChange={(e) => setForm({ ...form, registrationEnabled: e.target.checked })} className="accent-[#292929]" />
                    <span>Enable Online Registration</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.allowTeam} onChange={(e) => setForm({ ...form, allowTeam: e.target.checked })} className="accent-[#292929]" />
                    <span>Allow Team Registration</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={form.requiresApproval} onChange={(e) => setForm({ ...form, requiresApproval: e.target.checked })} className="accent-[#292929]" />
                    <span>Require Admin Approval Before Confirming</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Max Capacity (Optional)</label>
                    <input type="number" value={form.maxCapacity} onChange={(e) => setForm({ ...form, maxCapacity: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-[#171717]">Registration Availability</label>
                    <select value={form.registrationAvailability} onChange={(e) => setForm({ ...form, registrationAvailability: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white">
                      <option value="NOT_YET_OPEN">Not Yet Open</option>
                      <option value="OPEN">Open</option>
                      <option value="CLOSED">Closed</option>
                      <option value="SOLD_OUT">Sold Out</option>
                      <option value="WAITLIST_OPEN">Waitlist Open</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Eligibility Summary</label>
                  <textarea rows={2} value={form.eligibilitySummary} onChange={(e) => setForm({ ...form, eligibilitySummary: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">Rules Summary</label>
                  <textarea rows={2} value={form.rulesSummary} onChange={(e) => setForm({ ...form, rulesSummary: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                </div>
              </div>
            )}

            {step === 5 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 5 — Ticket &amp; Pricing Configuration</h2>
                <label className="inline-flex items-center gap-2 text-sm cursor-pointer text-[#171717]">
                  <input type="checkbox" checked={form.isFree} onChange={(e) => setForm({ ...form, isFree: e.target.checked })} className="accent-[#292929]" />
                  <span>Free Admission Event (₹0)</span>
                </label>
                {!form.isFree && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-[#171717]">Base Ticket / Entry Fee (INR ₹)</label>
                      <input
                        type="number"
                        min={0}
                        value={form.feeRupees}
                        onChange={(e) => {
                          setForm({ ...form, feeRupees: e.target.value });
                          setInitialTicket((t) => ({ ...t, priceRupees: e.target.value }));
                        }}
                        className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                      />
                    </div>
                    {!eventId && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#171717]">Initial Ticket Pass Name</label>
                        <input
                          value={initialTicket.name}
                          onChange={(e) => setInitialTicket({ ...initialTicket, name: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                        />
                      </div>
                    )}
                    {!eventId && (
                      <div className="space-y-1">
                        <label className="text-xs font-semibold text-[#171717]">Total Ticket Quantity</label>
                        <input
                          type="number"
                          value={initialTicket.totalQuantity}
                          onChange={(e) => setInitialTicket({ ...initialTicket, totalQuantity: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                        />
                      </div>
                    )}
                  </div>
                )}
                {eventId && (
                  <p className="text-xs text-[#64748B]">
                    Manage multiple ticket tiers (VIP, Early Bird, Group) in{' '}
                    <Link href={`/admin/tickets?eventId=${eventId}`} className="text-[#805A12] font-semibold underline">
                      Tickets &amp; Passes Manager
                    </Link>.
                  </p>
                )}
              </div>
            )}

            {step === 6 && (
              <div className="space-y-4">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 6 — Highlights &amp; SEO Metadata</h2>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#171717]">Event Highlights</label>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, highlights: [...form.highlights, { title: '', description: '' }] })}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#805A12] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Highlight
                    </button>
                  </div>
                  {form.highlights.map((h, i) => (
                    <div key={i} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        placeholder="Highlight Title"
                        value={h.title}
                        onChange={(e) => {
                          const next = [...form.highlights];
                          next[i].title = e.target.value;
                          setForm({ ...form, highlights: next });
                        }}
                        className="sm:col-span-4 px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                      />
                      <input
                        placeholder="Short Description"
                        value={h.description}
                        onChange={(e) => {
                          const next = [...form.highlights];
                          next[i].description = e.target.value;
                          setForm({ ...form, highlights: next });
                        }}
                        className="sm:col-span-7 px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, highlights: form.highlights.filter((_, idx) => idx !== i) })
                        }
                        className="sm:col-span-1 text-[#DC2626] p-2 cursor-pointer"
                        aria-label="Remove highlight"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">SEO Page Title</label>
                  <input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-[#171717]">SEO Meta Description</label>
                  <textarea rows={2} value={form.seoDescription} onChange={(e) => setForm({ ...form, seoDescription: e.target.value })} className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm" />
                </div>
              </div>
            )}

            {step === 7 && (
              <div className="space-y-5">
                <h2 className="font-heading text-xl font-bold text-[#171717]">Step 7 — Preview &amp; Publish</h2>
                <div className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-2 text-sm text-[#171717]">
                  <p><strong>Event:</strong> {form.name} ({form.code})</p>
                  <p><strong>Dedicated Microsite URL:</strong> <code className="text-[#805A12]">/events/{form.slug}</code></p>
                  <p><strong>Fee:</strong> {form.isFree ? 'Free' : `₹${form.feeRupees}`}</p>
                  <p><strong>Current Lifecycle Status:</strong> {form.lifecycleStatus}</p>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => handleSave('DRAFT')}
                    className="px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    Save as Draft
                  </button>
                  {canPublishDirectly ? (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('PUBLISHED')}
                      className="px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer transition-colors"
                    >
                      Publish Event Live
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleSave('PENDING_APPROVAL')}
                      className="px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer transition-colors"
                    >
                      Submit for Super Admin Approval
                    </button>
                  )}
                  {eventId && (
                    <Link
                      href={`/events/${form.slug}?preview=1`}
                      target="_blank"
                      className="px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold transition-colors"
                    >
                      Open Microsite Preview
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* Step Navigation Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0]">
              <button
                type="button"
                disabled={step === 1}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-xs font-semibold text-[#292929] disabled:opacity-40 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Previous Step
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave()}
                  className="px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                {step < 7 && (
                  <button
                    type="button"
                    onClick={() => setStep((s) => Math.min(7, s + 1))}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer transition-colors"
                  >
                    Next Step
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
