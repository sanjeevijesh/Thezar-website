import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { FAQAccordion } from '@/components/FAQAccordion';
import { HeroBannerCarousel } from '@/components/HeroBannerCarousel';
import { UpcomingEventsShowcase } from '@/components/UpcomingEventsShowcase';
import { CategoryExplorerShowcase } from '@/components/CategoryExplorerShowcase';
import { OFFICIAL_FAQS } from '@/lib/faq-data';
import type {
  AdvertisementCampaign,
  CmsSection,
  District,
  GalleryImage,
  HeroBanner,
  HeroSettings,
  PlatformCategory,
  Testimonial,
  ThezarEvent,
} from '@/lib/types';

interface CmsBlockRendererProps {
  sections: CmsSection[];
  events: ThezarEvent[];
  districts: District[];
  platformCategories: PlatformCategory[];
  gallery: GalleryImage[];
  heroBanners?: HeroBanner[];
  heroSettings?: HeroSettings | null;
  testimonials?: Testimonial[];
  inlineBanners?: AdvertisementCampaign[];
  lang?: 'en' | 'ta';
}

export function CmsBlockRenderer({
  sections,
  events,
  districts,
  platformCategories,
  gallery,
  heroBanners = [],
  heroSettings = null,
  testimonials = [],
  inlineBanners = [],
  lang = 'en',
}: CmsBlockRendererProps) {
  const t = (en?: string | null, ta?: string | null) => (lang === 'ta' && ta ? ta : en || '');

  const getThemeClasses = (theme: CmsSection['backgroundTheme']) => {
    switch (theme) {
      case 'burgundy':
      case 'royal':
        return 'bg-[#292929] text-white border-y border-[#E2E8F0]';
      case 'gold-tint':
        return 'bg-[#FFFAF0] text-[#171717] border-y border-[#E9B44C]/30';
      case 'ivory':
        return 'bg-[#FAFAFA] text-[#171717] border-y border-[#E2E8F0]';
      case 'white':
      default:
        return 'bg-white text-[#171717]';
    }
  };

  return (
    <div className="w-full">
      {sections.map((section) => {
        const heading = t(section.heading, section.tamilHeading);
        const subheading = t(section.subheading, section.tamilSubheading);
        const description = t(section.description, section.tamilDescription);
        const btnText = t(section.buttonText, section.tamilButtonText);
        const themeCls = getThemeClasses(section.backgroundTheme);
        const isDark = section.backgroundTheme === 'burgundy' || section.backgroundTheme === 'royal';

        if (section.blockType === 'HERO') {
          return (
            <HeroBannerCarousel
              key={section.id}
              events={events}
              districts={districts}
              platformCategories={platformCategories}
              heroBanners={heroBanners}
              heroSettings={heroSettings}
              lang={lang}
              allowDevSampleSlides={process.env.NODE_ENV === 'development'}
              fallbackCms={{
                heading,
                subheading,
                description,
                desktopImageUrl: section.desktopImageUrl,
                mobileImageUrl: section.mobileImageUrl,
                imageAlt: section.imageAlt,
                buttonText: btnText,
                buttonHref: section.buttonHref,
                secondaryButtonText: section.secondaryButtonText,
                secondaryButtonHref: section.secondaryButtonHref,
              }}
            />
          );
        }

        if (section.blockType === 'FEATURED_EVENTS') {
          return (
            <UpcomingEventsShowcase
              key={section.id}
              heading={heading || 'Featured & Upcoming Events'}
              subheading={subheading || 'CURATED EXPERIENCES'}
              description={description}
              viewAllLabel={btnText || 'View All Events'}
              viewAllHref={section.buttonHref || '/events'}
              events={events}
              districts={districts}
              platformCategories={platformCategories}
              inlineBanners={inlineBanners}
              themeCls={themeCls}
            />
          );
        }

        if (section.blockType === 'DISTRICT_EXPLORER') {
          const highlightDistricts = districts.slice(0, 8);
          const fallbackDistrictImages: Record<string, string> = {
            thoothukudi: '/images/districts/thoothukudi.jpg',
            tirunelveli: '/images/districts/tirunelveli.jpg',
            ariyalur: '/images/districts/ariyalur.jpg',
            chengalpattu: '/images/districts/chengalpattu.jpg',
            chennai: '/images/districts/chennai.jpg',
            coimbatore: '/images/districts/coimbatore.jpg',
            cuddalore: '/images/districts/cuddalore.jpg',
            dharmapuri: '/images/districts/dharmapuri.jpg',
          };

          return (
            <section
              key={section.id}
              className="py-16 sm:py-20 bg-white text-[#171717] border-b border-[#E2E8F0]"
            >
              <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-10">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-2 max-w-2xl">
                    {subheading && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                        {subheading}
                      </p>
                    )}
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717]">
                      {heading}
                    </h2>
                    {description && (
                      <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                        {description}
                      </p>
                    )}
                  </div>

                  {btnText && section.buttonHref && (
                    <Link
                      href={section.buttonHref}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] hover:border-[#CBD5E1] text-sm font-semibold text-[#292929] transition-colors shrink-0"
                    >
                      <span>{btnText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                </div>

                {/* Clean 4-Column Photographic SaaS Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {highlightDistricts.map((d) => {
                    const count = events.filter(
                      (e) => e.districtId === d.id || e.districtIds?.includes(d.id)
                    ).length;
                    const bannerSrc =
                      fallbackDistrictImages[d.slug] || d.bannerUrl || '/districts-hero.jpg';

                    return (
                      <Link
                        key={d.id}
                        href={`/districts/${d.slug}`}
                        className="group bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col transition-all duration-200 hover:-translate-y-0.5"
                      >
                        <div className="relative aspect-[16/10] bg-[#FAFAFA] overflow-hidden">
                          <img
                            src={bannerSrc}
                            alt={`${d.name} district`}
                            loading="lazy"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-[6px] bg-[#292929]/90 text-white font-mono text-[11px] font-semibold tracking-wider">
                            {d.code}
                          </span>
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                          <div className="space-y-1">
                            <h3 className="font-heading text-lg font-bold text-[#171717]">
                              {d.name}
                            </h3>
                            {d.tamilName && (
                              <p className="font-tamil text-xs text-[#64748B]">
                                {d.tamilName}
                              </p>
                            )}
                            <p className="pt-1 flex items-center gap-1.5 text-xs text-[#64748B]">
                              <MapPin className="w-3.5 h-3.5 text-[#805A12] shrink-0" />
                              <span className="truncate">
                                {count > 0
                                  ? `${count} Event${count > 1 ? 's' : ''} • ${d.zone} Zone`
                                  : `${d.zone} Zone Chapter`}
                              </span>
                            </p>
                          </div>

                          <div className="pt-2 border-t border-[#F1F5F9] flex items-center justify-between text-xs font-semibold text-[#171717] group-hover:text-[#805A12] transition-colors">
                            <span>Explore Events</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#E9B44C]" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </section>
          );
        }

        if (section.blockType === 'CATEGORY_EXPLORER') {
          return (
            <CategoryExplorerShowcase
              key={section.id}
              heading={heading || 'Experiences Across Every Interest'}
              subheading={subheading || 'EVENT CATEGORIES'}
              description={description}
              viewAllLabel={btnText}
              viewAllHref={section.buttonHref || '/categories'}
              platformCategories={platformCategories}
              events={events}
              lang={lang}
            />
          );
        }

        if (section.blockType === 'ICON_CARDS') {
          const cards =
            (section.contentJson?.cards as Array<{ num?: string; title: string; desc: string }>) ||
            [];
          const closingLine = section.contentJson?.closingLine as string | undefined;

          return (
            <section
              key={section.id}
              className={`py-16 sm:py-20 lg:py-24 ${themeCls} border-b border-[#E2E8F0]`}
            >
              <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                  {/* Left Editorial Manifesto */}
                  <div className="lg:col-span-5 lg:sticky lg:top-28 space-y-5">
                    {subheading && (
                      <p
                        className={`text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] ${
                          isDark ? 'text-[#E9B44C]' : 'text-[#805A12]'
                        }`}
                      >
                        {subheading}
                      </p>
                    )}

                    <h2
                      className={`font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] leading-[1.12] ${
                        isDark ? 'text-white' : 'text-[#171717]'
                      }`}
                    >
                      {heading}
                    </h2>

                    {description && (
                      <p
                        className={`text-sm sm:text-base leading-relaxed max-w-lg ${
                          isDark ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                        }`}
                      >
                        {description}
                      </p>
                    )}

                    <div className="w-14 h-[2px] bg-[#E9B44C]" aria-hidden="true" />

                    {closingLine && (
                      <p
                        className={`font-heading text-base sm:text-lg font-bold tracking-tight ${
                          isDark ? 'text-white' : 'text-[#171717]'
                        }`}
                      >
                        {closingLine}
                      </p>
                    )}

                    {btnText && section.buttonHref && (
                      <div className="pt-1">
                        <Link
                          href={section.buttonHref}
                          className={`group inline-flex items-center gap-2.5 px-6 py-3 rounded-[8px] text-sm font-semibold transition-colors ${
                            isDark
                              ? 'bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717]'
                              : 'bg-[#292929] hover:bg-[#171717] text-white'
                          }`}
                        >
                          <span>{btnText}</span>
                          <ArrowRight
                            className={`w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 ${
                              isDark ? 'text-[#171717]' : 'text-[#E9B44C]'
                            }`}
                          />
                        </Link>
                      </div>
                    )}
                  </div>

                  {/* Right Numbered Editorial Index */}
                  <div
                    className={`lg:col-span-7 divide-y border-t border-b ${
                      isDark
                        ? 'divide-white/15 border-white/15'
                        : 'divide-[#E2E8F0] border-[#E2E8F0]'
                    }`}
                  >
                    {cards.map((c, idx) => {
                      const num = c.num || String(idx + 1).padStart(2, '0');
                      return (
                        <div
                          key={idx}
                          className="group py-6 sm:py-7 flex flex-col sm:flex-row sm:items-baseline gap-2 sm:gap-7 transition-colors"
                        >
                          <span
                            className={`font-heading text-xl sm:text-2xl font-bold tabular-nums shrink-0 transition-colors ${
                              isDark
                                ? 'text-[#E9B44C]'
                                : 'text-[#B47D14] group-hover:text-[#171717]'
                            }`}
                          >
                            {num}
                          </span>
                          <div className="space-y-1.5">
                            <h3
                              className={`font-heading text-lg sm:text-xl font-bold tracking-tight ${
                                isDark ? 'text-white' : 'text-[#171717]'
                              }`}
                            >
                              {c.title}
                            </h3>
                            <p
                              className={`text-sm sm:text-[15px] leading-relaxed ${
                                isDark ? 'text-[#CBD5E1]' : 'text-[#64748B]'
                              }`}
                            >
                              {c.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (section.blockType === 'TIMELINE') {
          const steps =
            (section.contentJson?.steps as Array<{ num: string; title: string; desc: string }>) ||
            [];
          const closingLine = section.contentJson?.closingLine as string | undefined;

          return (
            <section
              key={section.id}
              className="py-16 sm:py-20 lg:py-24 bg-[#1B1B1B] text-white border-y border-white/10"
            >
              <div className="w-full max-w-[1600px] mx-auto px-4 sm:px-8 lg:px-14 xl:px-20 space-y-10 lg:space-y-12">
                {/* Editorial Header */}
                <div className="max-w-3xl space-y-3">
                  {subheading && (
                    <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.22em] text-[#E9B44C]">
                      {subheading}
                    </p>
                  )}
                  <h2 className="font-heading text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] text-white leading-[1.12]">
                    {heading}
                  </h2>
                  {description && (
                    <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed max-w-2xl">
                      {description}
                    </p>
                  )}
                </div>

                {/* 4-Step Connected Architectural Track */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {steps.map((s, idx) => (
                    <div
                      key={s.num}
                      className="group p-6 rounded-[12px] bg-[#222222] hover:bg-[#262626] border border-white/10 hover:border-[#E9B44C]/50 transition-colors duration-200 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <span className="font-heading text-2xl sm:text-3xl font-bold tabular-nums text-[#E9B44C]">
                            {s.num}
                          </span>
                          <span
                            aria-hidden="true"
                            className="h-px flex-1 bg-white/15 group-hover:bg-[#E9B44C]/50 transition-colors duration-200"
                          />
                          {idx < steps.length - 1 && (
                            <ArrowRight
                              aria-hidden="true"
                              className="hidden lg:block w-3.5 h-3.5 text-white/30 group-hover:text-[#E9B44C] transition-colors shrink-0"
                            />
                          )}
                        </div>

                        <div className="space-y-2">
                          <h3 className="font-heading text-lg sm:text-xl font-bold text-white tracking-tight leading-snug">
                            {s.title}
                          </h3>
                          <p className="text-sm text-[#CBD5E1] leading-relaxed">{s.desc}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Closing Statement & Primary CTA */}
                {(closingLine || (btnText && section.buttonHref)) && (
                  <div className="pt-7 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                    {closingLine ? (
                      <p className="font-heading text-lg sm:text-xl font-bold text-white tracking-tight">
                        {closingLine}
                      </p>
                    ) : (
                      <span />
                    )}

                    {btnText && section.buttonHref && (
                      <Link
                        href={section.buttonHref}
                        className="group inline-flex items-center justify-center gap-2.5 self-start sm:self-auto px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-bold transition-colors shrink-0"
                      >
                        <span>{btnText}</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (section.blockType === 'GALLERY') {
          if (gallery.length === 0) return null;
          return (
            <section key={section.id} className={`py-16 sm:py-20 ${themeCls}`}>
              <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                  <div className="space-y-1.5">
                    {subheading && (
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                        {subheading}
                      </p>
                    )}
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717]">{heading}</h2>
                  </div>
                  {btnText && section.buttonHref && (
                    <Link href={section.buttonHref} className="text-sm font-semibold text-[#292929] hover:text-[#171717] underline-offset-4 hover:underline">
                      {btnText}
                    </Link>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  {gallery.slice(0, 4).map((item) => (
                    <div
                      key={item.id}
                      className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-shadow"
                    >
                      <img src={item.imageUrl} alt={item.title} loading="lazy" className="w-full h-52 object-cover" />
                      <div className="p-4">
                        <p className="font-heading text-sm font-bold text-[#171717] line-clamp-1">{item.title}</p>
                        <p className="text-xs text-[#64748B] mt-0.5">{item.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.blockType === 'TESTIMONIALS') {
          if (testimonials.length === 0) return null;
          return (
            <section key={section.id} className={`py-16 sm:py-20 ${themeCls}`}>
              <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-8">
                <h2 className="font-heading text-3xl font-bold text-center text-[#171717]">{heading}</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {testimonials.map((tm) => (
                    <blockquote
                      key={tm.id}
                      className="bg-white p-6 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3"
                    >
                      <p className="text-sm text-[#171717] italic leading-relaxed">&ldquo;{tm.quote}&rdquo;</p>
                      <footer className="text-xs font-semibold text-[#805A12]">
                        {tm.authorName}
                        {tm.districtName ? ` • ${tm.districtName}` : ''}
                      </footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>
          );
        }

        if (section.blockType === 'FAQ') {
          return (
            <section key={section.id} className={`py-16 sm:py-20 ${themeCls}`}>
              <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-8">
                <div className="text-center max-w-2xl mx-auto space-y-2">
                  {subheading && (
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
                      {subheading}
                    </p>
                  )}
                  <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717]">{heading}</h2>
                  {description && <p className="text-sm text-[#64748B]">{description}</p>}
                </div>
                <div className="max-w-4xl mx-auto">
                  <FAQAccordion items={OFFICIAL_FAQS.slice(0, 5)} />
                </div>
                {btnText && section.buttonHref && (
                  <div className="text-center">
                    <Link href={section.buttonHref} className="text-sm font-semibold text-[#292929] hover:text-[#171717] underline">
                      {btnText}
                    </Link>
                  </div>
                )}
              </div>
            </section>
          );
        }

        if (section.blockType === 'CTA_BANNER') {
          return (
            <section key={section.id} className="py-16 sm:py-20 bg-[#292929] text-white border-t border-[#E2E8F0]">
              <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 text-center space-y-5">
                {subheading && (
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E9B44C]">
                    {subheading}
                  </p>
                )}
                <h2 className="font-heading text-3xl sm:text-4xl font-bold text-white">
                  {heading}
                </h2>
                {description && (
                  <p className="text-sm sm:text-base max-w-2xl mx-auto text-[#CBD5E1]">
                    {description}
                  </p>
                )}
                <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
                  {btnText && section.buttonHref && (
                    <Link
                      href={section.buttonHref}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors shadow-sm"
                    >
                      <span>{btnText}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  )}
                  {section.secondaryButtonText && section.secondaryButtonHref && (
                    <Link
                      href={section.secondaryButtonHref}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] border border-white/25 text-sm font-semibold hover:bg-white/10 text-white transition-colors"
                    >
                      <span>{section.secondaryButtonText}</span>
                    </Link>
                  )}
                </div>
              </div>
            </section>
          );
        }

        if (section.blockType === 'DIVIDER') {
          return <div key={section.id} className="gold-rule w-full my-4" />;
        }
        if (section.blockType === 'SPACER') {
          return <div key={section.id} className="h-10 sm:h-16" aria-hidden="true" />;
        }

        return (
          <section key={section.id} className={`py-12 sm:py-16 ${themeCls}`}>
            <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-4">
              {subheading && (
                <p className={`text-xs font-semibold uppercase tracking-[0.2em] ${isDark ? 'text-[#E9B44C]' : 'text-[#805A12]'}`}>
                  {subheading}
                </p>
              )}
              {heading && (
                <h2 className={`font-heading text-2xl sm:text-3xl font-bold ${isDark ? 'text-white' : 'text-[#171717]'}`}>
                  {heading}
                </h2>
              )}
              {section.desktopImageUrl && (
                <img
                  src={section.desktopImageUrl}
                  alt={section.imageAlt || heading || 'THEZAR'}
                  className="w-full max-h-96 object-cover rounded-[12px] border border-[#E2E8F0]"
                />
              )}
              {section.videoUrl && (
                <video
                  src={section.videoUrl}
                  controls
                  className="w-full max-h-96 rounded-[12px] border border-[#E2E8F0]"
                />
              )}
              {description && (
                <div
                  className={`text-sm sm:text-base leading-relaxed whitespace-pre-line ${isDark ? 'text-[#CBD5E1]' : 'text-[#64748B]'}`}
                >
                  {description}
                </div>
              )}
              {btnText && section.buttonHref && (
                <Link
                  href={section.buttonHref}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
                >
                  <span>{btnText}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
