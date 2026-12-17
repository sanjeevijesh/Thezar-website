'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Eye, Plus, Trash2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { CmsSection, GalleryImage } from '@/lib/types';

export default function AdminAboutCmsPage() {
  const [sections, setSections] = useState<CmsSection[]>([]);
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Structured state aligned directly with resolveAboutContent & About CMS sections
  const [heroData, setHeroData] = useState({
    eyebrow: 'NOT JUST A NAME. A SHARED PURPOSE.',
    wordmark: 'THEZAR',
    subtitle: 'EVENTS & EXPERIENCES',
    headline: 'Built on passion.\nDesigned for people.',
    description:
      'Celebrating talent, connecting communities and creating extraordinary experiences that make every moment meaningful.',
    tamilHeading: 'திறமைகளைக் கொண்டாடும் ஓர் அரங்கம்.',
    ctaLabel: 'Discover Our Story ↓',
    wordmarkUrls: [
      '/images/events/wib-2026/community-cake-celebration.jpg',
      '/images/cake-thiruvila/hero-cake.jpg',
      '/images/events/wib-2026/networking-circle-candid.jpg',
    ] as string[],
    floatingUrls: [
      '/images/events/wib-2026/women-entrepreneurs-trio.jpg',
      '/images/events/wib-2026/community-cake-celebration.jpg',
      '/images/cake-thiruvila/hero-cake.jpg',
      '/images/events/wib-2026/stage-leadership-address.jpg',
      '/images/cake-thiruvila/sugar-artistry.jpg',
      '/images/events/wib-2026/smiling-community-trio.jpg',
      '/images/events/wib-2026/founders-table-discussion.jpg',
      '/images/cake-thiruvila/cake-showcase.jpg',
    ] as string[],
    isVisible: true,
    status: 'PUBLISHED' as 'DRAFT' | 'PUBLISHED',
  });

  const [storyData, setStoryData] = useState({
    eyebrow: 'THIS IS OUR STORY',
    primaryParagraph:
      'THEZAR is more than an event platform. It is a space where passion finds purpose, creativity finds recognition and people discover extraordinary possibilities.',
    supportingParagraph:
      'Through thoughtfully curated festivals, competitions, workshops and community experiences, THEZAR brings people together, encourages emerging talent and creates memories that last beyond the event itself.',
    ctaLabel: 'Discover Our Purpose ↘',
    primaryImage: '/images/events/wib-2026/grand-cake-winner-trophy.jpg',
    secondaryImage: '/images/events/wib-2026/memento-presentation-02.jpg',
    detailImage: '/images/events/wib-2026/awards-table-display.jpg',
    isVisible: true,
  });

  const [purposeData, setPurposeData] = useState({
    visionHeadline: 'A world where every talent has a stage.',
    visionDescription:
      'To build an inclusive and inspiring platform where creativity is celebrated, individuality is recognized and every passion has the opportunity to flourish.',
    visionImage: '/images/events/wib-2026/engaged-audience-session.jpg',
    missionHeadline: 'Turning passion into possibilities.',
    missionDescription:
      'To create thoughtfully curated events and meaningful experiences that encourage participation, celebrate talent and bring communities closer together.',
    missionImage: '/images/events/wib-2026/group-portrait-stage.jpg',
    defaultPanel: 'vision' as 'vision' | 'mission',
  });

  const [ctaData, setCtaData] = useState({
    eyebrow: "LET'S CREATE SOMETHING EXTRAORDINARY",
    description:
      "Whether you're here to celebrate your talent, discover new experiences or connect with inspiring communities, your next extraordinary moment begins with THEZAR.",
    primaryLabel: 'Explore Events →',
    primaryHref: '/events',
    secondaryLabel: 'Connect With Us ↗',
    secondaryHref: '/contact',
  });

  useEffect(() => {
    Promise.all([
      fetch('/api/cms/pages?slug=about&preview=1').then((r) => r.json()),
      fetch('/api/gallery?scope=admin').then((r) => r.json()),
    ]).then(([cmsRes, galRes]) => {
      if (galRes?.gallery) setGallery(galRes.gallery);
      const secs: CmsSection[] = cmsRes?.sections || [];
      setSections(secs);
      const h = secs.find((s) => s.internalName === 'about_hero');
      if (h) {
        const cj = (h.contentJson || {}) as any;
        setHeroData((prev) => ({
          ...prev,
          eyebrow: h.subheading || prev.eyebrow,
          headline: h.heading || prev.headline,
          description: h.description || prev.description,
          tamilHeading: h.tamilHeading || prev.tamilHeading,
          ctaLabel: h.buttonText || prev.ctaLabel,
          wordmarkUrls: Array.isArray(cj.wordmarkUrls) && cj.wordmarkUrls.length > 0 ? cj.wordmarkUrls : prev.wordmarkUrls,
          floatingUrls: Array.isArray(cj.floatingUrls) && cj.floatingUrls.length > 0 ? cj.floatingUrls : prev.floatingUrls,
          isVisible: h.isVisible,
          status: h.status === 'DRAFT' ? 'DRAFT' : 'PUBLISHED',
        }));
      }
      const st = secs.find((s) => s.internalName === 'about_story');
      if (st) {
        const cj = (st.contentJson || {}) as any;
        setStoryData((prev) => ({
          ...prev,
          eyebrow: st.subheading || prev.eyebrow,
          primaryParagraph: st.heading || prev.primaryParagraph,
          supportingParagraph: st.description || prev.supportingParagraph,
          ctaLabel: st.buttonText || prev.ctaLabel,
          primaryImage: cj.primaryImage || prev.primaryImage,
          secondaryImage: cj.secondaryImage || prev.secondaryImage,
          detailImage: cj.detailImage || prev.detailImage,
          isVisible: st.isVisible,
        }));
      }
      const vis = secs.find((s) => s.internalName === 'about_vision');
      const mis = secs.find((s) => s.internalName === 'about_mission');
      if (vis || mis) {
        setPurposeData((prev) => ({
          ...prev,
          visionHeadline: vis?.heading || prev.visionHeadline,
          visionDescription: vis?.description || prev.visionDescription,
          visionImage: vis?.desktopImageUrl || prev.visionImage,
          missionHeadline: mis?.heading || prev.missionHeadline,
          missionDescription: mis?.description || prev.missionDescription,
          missionImage: mis?.desktopImageUrl || prev.missionImage,
        }));
      }
      const cta = secs.find((s) => s.internalName === 'about_cta');
      if (cta) {
        setCtaData((prev) => ({
          ...prev,
          eyebrow: cta.subheading || prev.eyebrow,
          description: cta.description || prev.description,
          primaryLabel: cta.buttonText || prev.primaryLabel,
          primaryHref: cta.buttonHref || prev.primaryHref,
          secondaryLabel: cta.secondaryButtonText || prev.secondaryLabel,
          secondaryHref: cta.secondaryButtonHref || prev.secondaryHref,
        }));
      }
    });
  }, []);

  const saveAboutCms = async (status: 'DRAFT' | 'PUBLISHED') => {
    setSaving(true);
    setNotice(null);

    const payloads = [
      {
        sectionKey: 'about_hero',
        section: {
          blockType: 'HERO' as const,
          subheading: heroData.eyebrow,
          heading: heroData.headline,
          description: heroData.description,
          tamilHeading: heroData.tamilHeading,
          buttonText: heroData.ctaLabel,
          desktopImageUrl: heroData.wordmarkUrls[0] || '',
          isVisible: heroData.isVisible,
          status,
          contentJson: {
            wordmarkUrls: heroData.wordmarkUrls.filter(Boolean),
            floatingUrls: heroData.floatingUrls.filter(Boolean),
          },
        },
      },
      {
        sectionKey: 'about_story',
        section: {
          blockType: 'RICH_TEXT' as const,
          subheading: storyData.eyebrow,
          heading: storyData.primaryParagraph,
          description: storyData.supportingParagraph,
          buttonText: storyData.ctaLabel,
          desktopImageUrl: storyData.primaryImage,
          isVisible: storyData.isVisible,
          status,
          contentJson: {
            primaryImage: storyData.primaryImage,
            secondaryImage: storyData.secondaryImage,
            detailImage: storyData.detailImage,
          },
        },
      },
      {
        sectionKey: 'about_vision',
        section: {
          blockType: 'IMAGE' as const,
          heading: purposeData.visionHeadline,
          description: purposeData.visionDescription,
          desktopImageUrl: purposeData.visionImage,
          isVisible: true,
          status,
          contentJson: { defaultPanel: purposeData.defaultPanel },
        },
      },
      {
        sectionKey: 'about_mission',
        section: {
          blockType: 'IMAGE' as const,
          heading: purposeData.missionHeadline,
          description: purposeData.missionDescription,
          desktopImageUrl: purposeData.missionImage,
          isVisible: true,
          status,
        },
      },
      {
        sectionKey: 'about_cta',
        section: {
          blockType: 'CTA_BANNER' as const,
          subheading: ctaData.eyebrow,
          description: ctaData.description,
          buttonText: ctaData.primaryLabel,
          buttonHref: ctaData.primaryHref,
          secondaryButtonText: ctaData.secondaryLabel,
          secondaryButtonHref: ctaData.secondaryHref,
          isVisible: true,
          status,
        },
      },
    ];

    try {
      for (const p of payloads) {
        const res = await fetch('/api/cms/sections', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            slug: 'about',
            sectionKey: p.sectionKey,
            section: p.section,
            changeSummary: `Updated ${p.sectionKey} (${status})`,
          }),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok || !data?.success) {
          throw new Error(data?.error || `Failed to save ${p.sectionKey} (HTTP ${res.status})`);
        }
      }

      setNotice(
        status === 'PUBLISHED'
          ? 'About Us CMS published cleanly and live cache invalidated!'
          : 'About Us changes saved as Draft.'
      );
    } catch (err) {
      setNotice(err instanceof Error ? err.message : 'Failed to save About Us CMS');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              DYNAMIC STORYTELLING CMS
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              About Us Page Editor
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/about"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#171717]"
            >
              <Eye className="w-4 h-4" /> View Live /about
            </Link>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveAboutCms('DRAFT')}
              className="px-4 py-2 rounded-[8px] border border-[#E2E8F0] bg-white text-xs font-semibold text-[#292929] cursor-pointer"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => saveAboutCms('PUBLISHED')}
              className="px-5 py-2 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold cursor-pointer"
            >
              {saving ? 'Publishing...' : 'Publish About Page'}
            </button>
          </div>
        </div>

        {notice && (
          <div
            className={`p-3.5 rounded-[8px] border text-sm flex gap-2 ${
              notice.startsWith('Failed') || notice.includes('HTTP ') || notice.includes('Super Admin')
                ? 'bg-[#FEE2E2] border-[#DC2626]/30 text-[#DC2626]'
                : 'bg-[#DCFCE7] border-[#15803D]/30 text-[#15803D]'
            }`}
          >
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Section 01: Hero & Photographic Wordmark */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            01. Photographic THEZAR Hero &amp; Floating Collage
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Eyebrow</label>
              <input
                value={heroData.eyebrow}
                onChange={(e) => setHeroData({ ...heroData, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Primary Headline (2 lines)</label>
              <textarea
                rows={2}
                value={heroData.headline}
                onChange={(e) => setHeroData({ ...heroData, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1 md:col-span-2">
              <label className="text-xs font-semibold text-[#171717]">Hero Description</label>
              <textarea
                rows={2}
                value={heroData.description}
                onChange={(e) => setHeroData({ ...heroData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Tamil Supporting Line</label>
              <input
                value={heroData.tamilHeading}
                onChange={(e) => setHeroData({ ...heroData, tamilHeading: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] font-tamil"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">CTA Label</label>
              <input
                value={heroData.ctaLabel}
                onChange={(e) => setHeroData({ ...heroData, ctaLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-[#805A12]">
                Photos Masked Inside &ldquo;THEZAR&rdquo; Letters
              </p>
              <button
                type="button"
                onClick={() =>
                  setHeroData({ ...heroData, wordmarkUrls: [...heroData.wordmarkUrls, ''] })
                }
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#292929] hover:text-[#805A12] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add Wordmark Slot
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {heroData.wordmarkUrls.map((url, idx) => (
                <div key={idx} className="flex items-end gap-2">
                  <div className="flex-1">
                    <MediaPickerField
                      label={`Wordmark Slide ${idx + 1}`}
                      value={url}
                      category="GALLERY"
                      onChange={(newUrl) => {
                        const next = [...heroData.wordmarkUrls];
                        next[idx] = newUrl;
                        setHeroData({ ...heroData, wordmarkUrls: next });
                      }}
                    />
                  </div>
                  {heroData.wordmarkUrls.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setHeroData({
                          ...heroData,
                          wordmarkUrls: heroData.wordmarkUrls.filter((_, i) => i !== idx),
                        })
                      }
                      className="p-2 rounded-[8px] border border-[#FECACA] text-[#DC2626] mb-0.5 cursor-pointer"
                      aria-label="Remove slot"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#805A12]">
              Surrounding Floating Collage Photographs (Slots 01–08)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {heroData.floatingUrls.map((url, idx) => (
                <MediaPickerField
                  key={idx}
                  label={`Floating Print 0${idx + 1}`}
                  value={url}
                  category="GALLERY"
                  onChange={(newUrl) => {
                    const next = [...heroData.floatingUrls];
                    next[idx] = newUrl;
                    setHeroData({ ...heroData, floatingUrls: next });
                  }}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Section 02: Editorial Brand Story */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            02. Editorial Brand Story Collage
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <MediaPickerField
              label="Primary Print"
              value={storyData.primaryImage}
              category="GALLERY"
              onChange={(url) => setStoryData({ ...storyData, primaryImage: url })}
            />
            <MediaPickerField
              label="Secondary Print"
              value={storyData.secondaryImage}
              category="GALLERY"
              onChange={(url) => setStoryData({ ...storyData, secondaryImage: url })}
            />
            <MediaPickerField
              label="Detail Print"
              value={storyData.detailImage}
              category="GALLERY"
              onChange={(url) => setStoryData({ ...storyData, detailImage: url })}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Opening Statement</label>
              <textarea
                rows={3}
                value={storyData.primaryParagraph}
                onChange={(e) => setStoryData({ ...storyData, primaryParagraph: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Supporting Story</label>
              <textarea
                rows={3}
                value={storyData.supportingParagraph}
                onChange={(e) => setStoryData({ ...storyData, supportingParagraph: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>
        </section>

        {/* Section 03: Vision & Mission */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            03. Vision &amp; Mission Interactive Panels
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
            <div className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-3">
              <p className="text-xs font-bold uppercase text-[#805A12]">Our Vision</p>
              <input
                value={purposeData.visionHeadline}
                onChange={(e) => setPurposeData({ ...purposeData, visionHeadline: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
              />
              <textarea
                rows={2}
                value={purposeData.visionDescription}
                onChange={(e) => setPurposeData({ ...purposeData, visionDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
              />
              <MediaPickerField
                label="Vision Panel Image"
                value={purposeData.visionImage}
                category="GALLERY"
                onChange={(url) => setPurposeData({ ...purposeData, visionImage: url })}
              />
            </div>

            <div className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-3">
              <p className="text-xs font-bold uppercase text-[#805A12]">Our Mission</p>
              <input
                value={purposeData.missionHeadline}
                onChange={(e) => setPurposeData({ ...purposeData, missionHeadline: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
              />
              <textarea
                rows={2}
                value={purposeData.missionDescription}
                onChange={(e) => setPurposeData({ ...purposeData, missionDescription: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-white"
              />
              <MediaPickerField
                label="Mission Panel Image"
                value={purposeData.missionImage}
                category="GALLERY"
                onChange={(url) => setPurposeData({ ...purposeData, missionImage: url })}
              />
            </div>
          </div>
        </section>

        {/* Section 06: Final CTA */}
        <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4 text-sm">
          <h2 className="font-heading text-lg font-bold text-[#171717]">06. Final Brand CTA</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Eyebrow</label>
              <input
                value={ctaData.eyebrow}
                onChange={(e) => setCtaData({ ...ctaData, eyebrow: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">CTA Description</label>
              <input
                value={ctaData.description}
                onChange={(e) => setCtaData({ ...ctaData, description: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Primary Button Label</label>
              <input
                value={ctaData.primaryLabel}
                onChange={(e) => setCtaData({ ...ctaData, primaryLabel: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Primary Button Destination</label>
              <input
                value={ctaData.primaryHref}
                onChange={(e) => setCtaData({ ...ctaData, primaryHref: e.target.value })}
                className="w-full px-3 py-2 rounded-[8px] border border-[#E2E8F0]"
              />
            </div>
          </div>
          <p className="text-xs text-[#64748B]">
            Note: Manifesto &amp; People photographs are automatically enriched from your {gallery.filter((g) => g.isPublished).length} published gallery photographs in Supabase / Dev store.
          </p>
        </section>
      </div>
    </AdminShell>
  );
}
