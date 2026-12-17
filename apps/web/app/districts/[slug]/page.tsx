import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Calendar, MapPin, Phone, Mail, ArrowRight, Bell } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';
import { THEZAR_BRAND } from '@/lib/brand';

export const dynamic = 'force-dynamic';

export default async function DistrictDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const district = await db.getDistrictBySlug(slug);
  if (!district || (!district.isActive && !district.isPublic)) {
    notFound();
  }

  const [allEvents, announcements, gallery, allRegistrations, allAttendance] = await Promise.all([
    db.listEvents({ includeUnpublished: false }),
    db.listAnnouncements(true),
    db.listGallery(true),
    dbCommerce.listRegistrations(),
    dbCommerce.listAttendance(),
  ]);

  const districtEvents = allEvents.filter(
    (e) => e.districtId === district.id || e.districtIds?.includes(district.id)
  );
  const districtEventIds = new Set(districtEvents.map((e) => e.id));
  const upcomingEvents = districtEvents.filter((e) => e.lifecycleStatus !== 'COMPLETED');
  const completedEvents = districtEvents.filter((e) => e.lifecycleStatus === 'COMPLETED');
  const districtAnnouncements = announcements.filter(
    (a) => a.districtId === district.id || (a.eventId && districtEventIds.has(a.eventId))
  );
  const districtGallery = gallery.filter(
    (g) => g.districtId === district.id || (g.eventId && districtEventIds.has(g.eventId))
  );

  const dRegs = allRegistrations.filter(
    (r) => r.districtId === district.id || districtEventIds.has(r.eventId)
  );
  const dConfirmed = dRegs.filter((r) => r.status === 'CONFIRMED').length;
  const dAtt = allAttendance.filter(
    (a) => a.districtId === district.id || districtEventIds.has(a.eventId)
  ).length;

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-white text-[#171717]">
        <section className="bg-white text-[#171717] border-b border-[#E2E8F0] py-12 sm:py-16">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
              THEZAR DISTRICT CHAPTER • {district.state.toUpperCase()}
            </p>
            <div className="flex flex-wrap items-baseline gap-3">
              <h1 className="font-heading text-3xl sm:text-5xl font-bold text-[#171717]">{district.name}</h1>
              {district.tamilName && (
                <span className="font-tamil text-xl sm:text-2xl text-[#64748B] font-medium">
                  ({district.tamilName})
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Code: <strong className="font-mono text-[#171717]">{district.code}</strong> • Zone:{' '}
              {district.zone} • HQ: {district.headquarters || district.name}
            </p>
            {district.description && (
              <p className="text-sm sm:text-base text-[#64748B] max-w-3xl">{district.description}</p>
            )}
          </div>
        </section>

        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 py-8 space-y-10 bg-[#FAFAFA]/60">
          <Breadcrumbs
            items={[{ label: 'Districts', href: '/districts' }, { label: district.name }]}
          />

          {/* Real District Statistics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { label: 'Total Events', value: districtEvents.length },
              { label: 'Upcoming / Active', value: upcomingEvents.length },
              { label: 'Confirmed Registrations', value: dConfirmed },
              {
                label: 'Attendance Rate',
                value: dConfirmed > 0 ? `${Math.round((dAtt / dConfirmed) * 100)}%` : '0%',
              },
            ].map((st) => (
              <div key={st.label} className="bg-white p-5 rounded-[12px] border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
                <span className="text-xs text-[#64748B] block">{st.label}</span>
                <span className="font-heading text-2xl font-bold text-[#171717] mt-1 block">{st.value}</span>
              </div>
            ))}
          </div>

          {/* Upcoming & Featured District Events */}
          <section className="space-y-5">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717]">
              Events in {district.name}
            </h2>
            {districtEvents.length === 0 ? (
              <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] text-center space-y-3">
                <p className="font-heading text-xl font-bold text-[#171717]">
                  No Events Scheduled in {district.name} Yet
                </p>
                <p className="text-sm text-[#64748B]">
                  Check back soon or browse active events across other districts.
                </p>
                <Link
                  href="/events"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-sm font-semibold"
                >
                  <span>Browse All Events</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {districtEvents.map((evt) => (
                  <article
                    key={evt.id}
                    className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] flex flex-col transition-shadow"
                  >
                    <img
                      src={evt.thumbnailUrl || evt.coverImageUrl || '/hero-stage.jpg'}
                      alt={evt.name}
                      className="w-full h-48 object-cover"
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="font-heading text-xl font-bold text-[#171717]">{evt.name}</h3>
                        <p className="text-sm text-[#64748B] line-clamp-2">
                          {evt.shortDescription || evt.description}
                        </p>
                        <p className="text-xs text-[#171717] flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#805A12]" />
                          <span>{evt.eventDate || 'Date TBA'}</span>
                        </p>
                        <p className="text-xs text-[#171717] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
                          <span>{evt.venueName || district.name}</span>
                        </p>
                      </div>
                      <Link
                        href={`/events/${evt.slug}`}
                        className="inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-xs font-semibold transition-colors"
                      >
                        <span>View Event</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {completedEvents.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-xl font-bold text-[#171717]">
                Completed Events ({completedEvents.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {completedEvents.map((e) => (
                  <Link
                    key={e.id}
                    href={`/events/${e.slug}`}
                    className="bg-white p-4 rounded-[12px] border border-[#E2E8F0] hover:border-[#CBD5E1]"
                  >
                    <p className="font-heading font-bold text-[#171717]">{e.name}</p>
                    <p className="text-xs text-[#64748B]">{e.venueName || district.name}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {districtAnnouncements.length > 0 && (
            <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#805A12]" />
                <span>District Announcements</span>
              </h2>
              <div className="space-y-3">
                {districtAnnouncements.map((a) => (
                  <div key={a.id} className="p-4 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0]">
                    <p className="font-semibold text-sm text-[#171717]">{a.title}</p>
                    <p className="text-xs sm:text-sm text-[#64748B] mt-1">{a.message}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {districtGallery.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-heading text-xl font-bold text-[#171717]">District Gallery</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {districtGallery.slice(0, 4).map((g) => (
                  <img
                    key={g.id}
                    src={g.imageUrl}
                    alt={g.title}
                    className="w-full h-36 object-cover rounded-[12px] border border-[#E2E8F0]"
                  />
                ))}
              </div>
            </section>
          )}

          {/* District Contact Card */}
          <section className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] space-y-2 text-sm">
            <h2 className="font-heading text-xl font-bold text-[#171717]">
              {district.name} Chapter Contact
            </h2>
            <p className="flex items-center gap-2 text-[#64748B]">
              <Phone className="w-4 h-4 text-[#805A12]" />
              <span>{district.contactPhone || THEZAR_BRAND.contact.phoneDisplay}</span>
            </p>
            <p className="flex items-center gap-2 text-[#64748B]">
              <Mail className="w-4 h-4 text-[#805A12]" />
              <span>{district.contactEmail || THEZAR_BRAND.contact.email}</span>
            </p>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
