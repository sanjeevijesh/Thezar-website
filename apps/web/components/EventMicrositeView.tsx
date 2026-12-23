import React from 'react';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  Ticket,
  CheckCircle2,
  ArrowRight,
  Clock,
  BookOpen,
  Award,
  Users,
  Share2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { CountdownTimer } from '@/components/CountdownTimer';
import { StickyMobileRegistrationBar } from '@/components/StickyMobileRegistrationBar';
import { FAQAccordion } from '@/components/FAQAccordion';
import { OFFICIAL_FAQS } from '@/lib/faq-data';
import type {
  District,
  EventCategory,
  EventFaq,
  EventPrize,
  EventRule,
  EventSpeaker,
  EventSponsor,
  GalleryImage,
  ScheduleItem,
  ThezarEvent,
  TicketType,
} from '@/lib/types';

interface EventMicrositeViewProps {
  event: ThezarEvent;
  district?: District | null;
  categories: EventCategory[];
  schedules: ScheduleItem[];
  rules: EventRule[];
  faqs: EventFaq[];
  speakers: EventSpeaker[];
  prizes: EventPrize[];
  sponsors: EventSponsor[];
  ticketTypes: TicketType[];
  gallery: GalleryImage[];
  isPreview?: boolean;
}

export function EventMicrositeView({
  event,
  district,
  categories,
  schedules,
  rules,
  faqs,
  speakers,
  prizes,
  sponsors,
  ticketTypes,
  gallery,
  isPreview = false,
}: EventMicrositeViewProps) {
  const lowestTicketPrice =
    ticketTypes.length > 0
      ? Math.min(...ticketTypes.map((t) => t.pricePaise))
      : event.registrationFeePaise;
  const feeRupees = Math.round(lowestTicketPrice / 100);
  const isRegOpen =
    event.registrationEnabled !== false &&
    event.registrationAvailability === 'OPEN' &&
    event.lifecycleStatus === 'PUBLISHED';

  const registerHref = `/events/${event.slug}/register`;

  // JSON-LD Event structured data (accurate event info only)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.name,
    description: event.shortDescription || event.description,
    ...(event.eventDate ? { startDate: event.eventDate } : {}),
    location: {
      '@type': 'Place',
      name: event.venueName || district?.name || 'Tamil Nadu',
      address: event.venueAddress || district?.name || 'Tamil Nadu, India',
    },
    organizer: {
      '@type': 'Organization',
      name: event.organizerName || 'THEZAR',
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar announcementText={event.announcementBarText} />

      <main id="main-content" className="flex-1 bg-white text-[#171717] pb-24 lg:pb-12">
        {isPreview && (
          <div className="bg-[#FEF3C7] border-b border-[#FDE68A] text-[#B45309] text-xs font-semibold text-center py-2 px-4">
            ADMIN PREVIEW MODE · Status: {event.lifecycleStatus} (Not visible to public visitors until published)
          </div>
        )}

        {/* Event Microsite Hero */}
        <section className="relative bg-white text-[#171717] border-b border-[#E2E8F0] py-10 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-7 space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-[6px] bg-[#FFFAF0] border border-[#E9B44C]/50 text-[#805A12] text-xs font-semibold uppercase tracking-[0.18em]">
                THEZAR {event.eventType ? `• ${event.eventType.toUpperCase()}` : 'EVENT'}
                {district ? ` • ${district.name.toUpperCase()}` : ''}
              </div>
              <div>
                <h1
                  className="font-heading font-bold text-[#171717] leading-tight"
                  style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.6rem)' }}
                >
                  {event.name}
                </h1>
                {event.tamilName && (
                  <p className="font-tamil text-lg sm:text-xl text-[#64748B] font-semibold mt-1">
                    {event.tamilName}
                  </p>
                )}
              </div>
              {event.tagline && (
                <p className="font-heading text-lg sm:text-xl text-[#292929] border-l-2 border-[#E9B44C] pl-4">
                  {event.tagline}
                </p>
              )}
              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-2xl">
                {event.description}
              </p>

              {/* Microsite Sub-navigation Links */}
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href={`/events/${event.slug}/schedule`}
                  className="px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F5F5F5] text-xs font-medium text-[#292929] transition-colors"
                >
                  Schedule
                </Link>
                {categories.length > 0 && (
                  <Link
                    href={`/events/${event.slug}/categories`}
                    className="px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F5F5F5] text-xs font-medium text-[#292929] transition-colors"
                  >
                    Categories ({categories.length})
                  </Link>
                )}
                <Link
                  href={`/events/${event.slug}/tickets`}
                  className="px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F5F5F5] text-xs font-medium text-[#292929] transition-colors"
                >
                  Tickets
                </Link>
                <Link
                  href={`/events/${event.slug}/rules`}
                  className="px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F5F5F5] text-xs font-medium text-[#292929] transition-colors"
                >
                  Rules
                </Link>
                <Link
                  href={`/events/${event.slug}/venue`}
                  className="px-3.5 py-1.5 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:bg-[#F5F5F5] text-xs font-medium text-[#292929] transition-colors"
                >
                  Venue
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-[16px] overflow-hidden border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] bg-[#FAFAFA]">
                <img
                  src={event.desktopBannerUrl || event.coverImageUrl || '/hero-stage.jpg'}
                  alt={event.name}
                  className="w-full h-56 sm:h-80 object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-10 bg-[#FAFAFA]/60">
          <Breadcrumbs items={[{ label: 'Events', href: '/events' }, { label: event.name }]} />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Main Event Content */}
            <div className="lg:col-span-8 space-y-8 sm:space-y-10 min-w-0">
              {event.eventDate && (
                <div className="bg-[#292929] text-white rounded-[12px] p-6 border border-[#E2E8F0]">
                  <CountdownTimer
                    targetDate={event.eventDate}
                    eventStartTime={event.eventStartTime}
                    eventName={event.name}
                    status={event.lifecycleStatus}
                  />
                </div>
              )}

              {/* Highlights */}
              {event.highlights && event.highlights.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                    Event Highlights
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {event.highlights.map((h, i) => (
                      <div key={i} className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-1.5">
                        <h3 className="font-heading text-lg font-bold text-[#171717]">{h.title}</h3>
                        <p className="text-sm text-[#64748B]">{h.description}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Tickets Overview */}
              {ticketTypes.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                      Tickets &amp; Passes
                    </h2>
                    <Link href={`/events/${event.slug}/tickets`} className="text-sm font-semibold text-[#805A12] hover:underline">
                      View All Tickets
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {ticketTypes.map((tt) => {
                      const remaining = Math.max(0, tt.totalQuantity - tt.reservedQuantity - tt.soldQuantity);
                      return (
                        <div key={tt.id} className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-heading text-lg font-bold text-[#171717]">{tt.name}</h3>
                            <span className="font-bold text-[#805A12] bg-[#FCF1D9] px-2.5 py-0.5 rounded-[6px] text-sm">
                              {tt.pricePaise === 0 ? 'FREE' : `₹${(tt.pricePaise / 100).toFixed(0)}`}
                            </span>
                          </div>
                          {tt.description && <p className="text-xs text-[#64748B]">{tt.description}</p>}
                          <p className="text-[11px] text-[#64748B]">
                            {remaining > 0 ? `${remaining} passes available` : 'Sold Out'}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Competition Categories */}
              {categories.length > 0 && (
                <section className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                      Categories
                    </h2>
                    <Link href={`/events/${event.slug}/categories`} className="text-sm font-semibold text-[#805A12] hover:underline">
                      View All
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/events/${event.slug}/categories/${cat.slug}`}
                        className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] hover:border-[#E9B44C] transition-colors space-y-2"
                      >
                        <h3 className="font-heading text-lg font-bold text-[#171717]">{cat.name}</h3>
                        {cat.tamilName && <p className="font-tamil text-xs text-[#64748B]">{cat.tamilName}</p>}
                        <p className="text-sm text-[#64748B] line-clamp-2">{cat.description}</p>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#805A12]">
                          Details <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* Speakers / Judges / Guests */}
              {speakers.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] flex items-center gap-2">
                    <Users className="w-6 h-6 text-[#805A12]" />
                    <span>Speakers, Judges &amp; Guests</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {speakers.map((sp) => (
                      <div key={sp.id} className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] flex gap-4">
                        {sp.photoUrl && (
                          <img src={sp.photoUrl} alt={sp.name} className="w-14 h-14 rounded-full object-cover border border-[#E2E8F0]" />
                        )}
                        <div>
                          <span className="text-[10px] uppercase tracking-wider font-semibold text-[#805A12]">{sp.roleType}</span>
                          <h3 className="font-heading text-base font-bold text-[#171717]">{sp.name}</h3>
                          {sp.designation && <p className="text-xs text-[#64748B]">{sp.designation}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Prizes */}
              {prizes.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] flex items-center gap-2">
                    <Award className="w-6 h-6 text-[#805A12]" />
                    <span>Prizes &amp; Recognition</span>
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {prizes.map((p) => (
                      <div key={p.id} className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] space-y-1">
                        {p.rankLabel && <span className="text-xs font-bold text-[#805A12]">{p.rankLabel}</span>}
                        <h3 className="font-heading text-lg font-bold text-[#171717]">{p.title}</h3>
                        {p.rewardValue && <p className="text-sm font-semibold text-[#805A12]">{p.rewardValue}</p>}
                        {p.description && <p className="text-xs text-[#64748B]">{p.description}</p>}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Schedule */}
              {schedules.length > 0 && (
                <section className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] space-y-5">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                      Event Schedule
                    </h2>
                    <Link href={`/events/${event.slug}/schedule`} className="text-sm font-semibold text-[#805A12] hover:underline">
                      Full Schedule
                    </Link>
                  </div>
                  <div className="space-y-3">
                    {schedules.map((s) => (
                      <div
                        key={s.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-4 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0]"
                      >
                        <div>
                          <p className="font-heading font-bold text-[#171717]">{s.activityName}</p>
                          {s.description && <p className="text-xs text-[#64748B]">{s.description}</p>}
                        </div>
                        <div className="text-xs font-medium text-[#805A12] flex items-center gap-1.5 shrink-0">
                          <Clock className="w-3.5 h-3.5" />
                          <span>{s.startTime || 'To Be Announced'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Eligibility & Rules */}
              {(event.eligibilitySummary || event.rulesSummary || rules.length > 0) && (
                <section className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                    Eligibility &amp; Guidelines
                  </h2>
                  {event.eligibilitySummary && (
                    <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">{event.eligibilitySummary}</p>
                  )}
                  {event.rulesSummary && (
                    <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">{event.rulesSummary}</p>
                  )}
                  {rules.map((r) => (
                    <div key={r.id} className="p-4 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-1">
                      <h3 className="font-heading text-base font-bold text-[#171717]">{r.title}</h3>
                      <p className="text-xs sm:text-sm text-[#64748B]">{r.content}</p>
                    </div>
                  ))}
                  <Link
                    href={`/events/${event.slug}/rules`}
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#805A12] hover:underline"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Read Complete Event Rules</span>
                  </Link>
                </section>
              )}

              {/* Event Gallery */}
              {gallery.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                    Event Gallery
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {gallery.slice(0, 4).map((g) => (
                      <div key={g.id} className="rounded-[12px] overflow-hidden border border-[#E2E8F0] bg-white">
                        <img src={g.imageUrl} alt={g.title} className="w-full h-36 object-cover" />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Sponsors */}
              {sponsors.length > 0 && (
                <section className="space-y-4">
                  <h2 className="font-heading text-2xl font-bold text-[#171717]">Event Partners &amp; Sponsors</h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {sponsors.map((sp) => (
                      <div key={sp.id} className="bg-white p-4 rounded-[12px] border border-[#E2E8F0] text-center space-y-2">
                        {sp.logoUrl && <img src={sp.logoUrl} alt={sp.name} className="h-12 mx-auto object-contain" />}
                        <p className="text-xs font-bold text-[#171717]">{sp.name}</p>
                        <p className="text-[10px] uppercase text-[#805A12]">{sp.tier}</p>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* FAQs */}
              <section className="space-y-4">
                <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
                  Event FAQs
                </h2>
                <FAQAccordion
                  items={
                    faqs.length > 0
                      ? faqs.map((f) => ({ id: f.id, question: f.question, answer: f.answer, category: f.category }))
                      : OFFICIAL_FAQS.slice(0, 4)
                  }
                />
              </section>
            </div>

            {/* Sticky Desktop Registration / Ticket Card (4 Cols) */}
            <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-[16px] p-5 sm:p-6 border border-[#E2E8F0] shadow-[0_12px_32px_rgba(0,0,0,0.08)] space-y-5 min-w-0">
              <div className="border-b border-[#F1F5F9] pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-widest text-[#805A12] block">
                  {event.isFree || feeRupees === 0 ? 'Event Admission' : 'Entry / Ticket Pricing'}
                </span>
                <p className="font-heading text-3xl font-bold text-[#171717] mt-1">
                  {event.isFree || feeRupees === 0 ? 'Free' : `₹${feeRupees}`}
                  <span className="text-xs font-sans font-normal text-[#64748B] ml-1.5">
                    {event.isFree || feeRupees === 0 ? 'Registration' : 'onwards'}
                  </span>
                </p>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-start gap-2.5">
                  <Calendar className="w-4 h-4 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs text-[#64748B] block">Date &amp; Time</span>
                    <span className="font-medium text-[#171717]">
                      {event.eventDate || 'To Be Announced'}
                      {event.eventStartTime ? ` • ${event.eventStartTime}` : ''}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs text-[#64748B] block">Venue &amp; District</span>
                    <span className="font-medium text-[#171717]">
                      {event.venueName || district?.name || 'To Be Announced'}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Ticket className="w-4 h-4 text-[#805A12] shrink-0 mt-0.5" />
                  <div>
                    <span className="text-xs text-[#64748B] block">Digital Pass</span>
                    <span className="font-medium text-[#171717]">
                      Instant QR Ticket in Participant Wallet
                    </span>
                  </div>
                </div>
              </div>

              {isRegOpen ? (
                <Link
                  href={registerHref}
                  className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[48px] transition-colors shadow-sm"
                >
                  <span>
                    {event.isFree || feeRupees === 0 ? 'Register Now (Free)' : `Register Now • ₹${feeRupees}`}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="w-full py-3 rounded-[8px] bg-[#F5F5F5] text-[#64748B] text-sm font-semibold cursor-not-allowed border border-[#E2E8F0]"
                >
                  {event.lifecycleStatus === 'COMPLETED' ? 'Event Completed' : 'Registration Closed'}
                </button>
              )}

              <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between text-xs text-[#64748B]">
                <span className="inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  Verified THEZAR Event
                </span>
                <Link
                  href={`/events/${event.slug}/venue`}
                  className="inline-flex items-center gap-1 text-[#171717] font-semibold hover:underline"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Venue Info
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <StickyMobileRegistrationBar
        eventTitle={event.name}
        feeDisplay={event.isFree || feeRupees === 0 ? 'Free' : `₹${feeRupees}`}
        registerHref={registerHref}
        isOpen={isRegOpen}
      />
      <Footer />
    </>
  );
}
