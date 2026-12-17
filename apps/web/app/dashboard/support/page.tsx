import React from 'react';
import Link from 'next/link';
import { Phone, Mail, MessageCircle, ArrowRight } from 'lucide-react';
import { ParticipantShell } from '@/components/ParticipantShell';
import { THEZAR_BRAND } from '@/lib/brand';

export default function ParticipantSupportPage() {
  return (
    <ParticipantShell>
      <div className="space-y-6 max-w-2xl">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
          Participant Support
        </h1>

        <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-5">
          <p className="text-sm text-[#64748B]">
            Need help with your THEZAR event registration, payment reconciliation, or Digital
            Event Pass? Reach out directly to the THEZAR team.
          </p>

          <div className="space-y-3 text-sm text-[#171717]">
            <a
              href={THEZAR_BRAND.contact.phoneHref}
              className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors"
            >
              <Phone className="w-4 h-4 text-[#805A12]" />
              <span>{THEZAR_BRAND.contact.phoneDisplay}</span>
            </a>
            <a
              href={THEZAR_BRAND.contact.emailHref}
              className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#805A12]" />
              <span>{THEZAR_BRAND.contact.email}</span>
            </a>
            <a
              href={THEZAR_BRAND.contact.whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3 p-3.5 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] hover:border-[#CBD5E1] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#805A12]" />
              <span>WhatsApp Helpdesk</span>
            </a>
          </div>

          <Link
            href="/contact"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold transition-colors"
          >
            <span>Submit Support Enquiry</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </ParticipantShell>
  );
}
