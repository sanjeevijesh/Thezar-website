import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, Ticket, CheckCircle2 } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Breadcrumbs } from '@/components/Breadcrumbs';
import { db } from '@/lib/server/db';
import { dbCommerce } from '@/lib/server/db-commerce';

export const dynamic = 'force-dynamic';

export default async function EventTicketsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { event } = await db.getEventBySlugOrRedirect(slug, false);
  if (!event) notFound();

  const ticketTypes = await dbCommerce.listTicketTypes(event.id, false);

  return (
    <>
      <Navbar />
      <main id="main-content" className="flex-1 bg-[#FAFAFA] text-[#171717] py-10 px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="w-full space-y-8">
          <Breadcrumbs
            items={[
              { label: 'Events', href: '/events' },
              { label: event.name, href: `/events/${event.slug}` },
              { label: 'Tickets' },
            ]}
          />

          <div className="space-y-2">
            <span className="inline-flex items-center px-3 py-1 rounded-[6px] bg-[#FCF1D9] text-[#805A12] border border-[#E9B44C]/50 text-[11px] font-bold uppercase tracking-[0.16em]">
              TICKETS &amp; PASSES
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] tracking-tight">
              {event.name} | Passes
            </h1>
          </div>

          {ticketTypes.length === 0 ? (
            <div className="bg-white rounded-[12px] p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] text-center space-y-4">
              <p className="text-sm text-[#64748B]">
                Standard registration fee:{' '}
                <strong className="text-[#171717]">
                  {event.isFree || event.registrationFeePaise === 0
                    ? 'Free Admission'
                    : `₹${(event.registrationFeePaise / 100).toFixed(2)}`}
                </strong>
              </p>
              <Link
                href={`/events/${event.slug}/register`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px]"
              >
                <span>Proceed to Registration</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {ticketTypes.map((tt) => {
                const available = Math.max(0, tt.totalQuantity - tt.reservedQuantity - tt.soldQuantity);
                return (
                  <div
                    key={tt.id}
                    className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] hover:border-[#CBD5E1] shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] transition-all flex flex-col justify-between space-y-5"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h2 className="font-heading text-xl font-bold text-[#171717] flex items-center gap-2">
                            <Ticket className="w-5 h-5 text-[#805A12]" />
                            <span>{tt.name}</span>
                          </h2>
                          {tt.tamilName && <p className="font-tamil text-xs text-[#805A12] mt-0.5">{tt.tamilName}</p>}
                        </div>
                        <span className="font-heading text-2xl font-bold text-[#171717]">
                          {tt.pricePaise === 0 ? 'FREE' : `₹${(tt.pricePaise / 100).toFixed(2)}`}
                        </span>
                      </div>
                      {tt.description && <p className="text-sm text-[#64748B] leading-relaxed">{tt.description}</p>}
                      <div className="text-xs text-[#64748B] space-y-1">
                        <p className="flex items-center gap-1.5">
                          <CheckCircle2 className={`w-3.5 h-3.5 ${available > 0 ? 'text-[#15803D]' : 'text-[#DC2626]'}`} />
                          <span>{available > 0 ? `${available} passes remaining` : 'Sold Out'}</span>
                        </p>
                        {tt.cancellationPolicy && <p>{tt.cancellationPolicy}</p>}
                      </div>
                    </div>

                    <Link
                      href={`/events/${event.slug}/register`}
                      className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors min-h-[44px]"
                    >
                      <span>Select &amp; Register</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
