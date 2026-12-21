'use client';

import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, ShieldCheck, Calendar, MapPin, Ticket, Loader2 } from 'lucide-react';
import { THEZAR_BRAND } from '@/lib/brand';
import { downloadFullDigitalPass } from '@/lib/pass-download';

interface DigitalEventPassProps {
  registrationCode: string;
  ticketCode?: string;
  participantName: string;
  categoryName?: string | null;
  ticketTypeName?: string | null;
  eventName: string;
  eventTamilName?: string | null;
  eventDate?: string | null;
  venueName?: string | null;
  passToken: string;
  status: string;
  accentColor?: string | null;
}

export function DigitalEventPass({
  registrationCode,
  ticketCode,
  participantName,
  categoryName,
  ticketTypeName,
  eventName,
  eventTamilName,
  eventDate,
  venueName,
  passToken,
  status,
  accentColor,
}: DigitalEventPassProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(passToken, {
      width: 240,
      margin: 2,
      color: {
        dark: '#171717',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [passToken]);

  const handleDownloadPass = async () => {
    if (!qrDataUrl || downloading) return;
    setDownloading(true);
    try {
      await downloadFullDigitalPass({
        registrationCode,
        ticketCode,
        participantName,
        categoryName,
        ticketTypeName,
        eventName,
        eventTamilName,
        eventDate,
        venueName,
        passToken,
        status,
        accentColor,
      });
    } finally {
      setDownloading(false);
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  const borderAccent = accentColor || '#E9B44C';

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div
        className="bg-white border border-[#E2E8F0] rounded-[16px] overflow-hidden shadow-[0_12px_32px_rgba(0,0,0,0.08)]"
        style={{ borderTopWidth: '4px', borderTopColor: borderAccent }}
      >
        {/* Graphite Black Pass Header */}
        <div className="bg-[#292929] text-white px-6 py-5 border-b border-white/10">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full overflow-hidden border border-[#E9B44C]/70 bg-white shrink-0">
                <img
                  src={THEZAR_BRAND.logo}
                  alt={THEZAR_BRAND.logoAlt}
                  width={44}
                  height={44}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#E9B44C] font-semibold">
                  THEZAR • DIGITAL EVENT PASS
                </p>
                <h2 className="font-heading text-xl sm:text-2xl font-bold text-white">
                  {eventName}
                </h2>
                {eventTamilName && (
                  <p className="font-tamil text-xs text-[#E9B44C]">{eventTamilName}</p>
                )}
              </div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] bg-[#E9B44C]/15 border border-[#E9B44C]/50 text-[11px] font-semibold text-[#E9B44C]">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{status}</span>
            </span>
          </div>
        </div>

        {/* Pass Body */}
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                Attendee Name
              </span>
              <span className="font-heading text-lg font-bold text-[#171717]">{participantName}</span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                {ticketCode ? 'Ticket / Registration ID' : 'Registration ID'}
              </span>
              <span className="font-mono text-base font-bold text-[#171717]">
                {ticketCode || registrationCode}
              </span>
              {ticketCode &&
                registrationCode &&
                ticketCode !== registrationCode &&
                ticketCode !== `TKT-${registrationCode}` && (
                  <span className="block font-mono text-[11px] text-[#64748B]">{registrationCode}</span>
                )}
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                Pass Type / Category
              </span>
              <span className="font-medium text-[#171717] inline-flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#805A12]" />
                <span>{ticketTypeName || categoryName || 'General Admission'}</span>
              </span>
            </div>
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                Event Date
              </span>
              <span className="font-medium text-[#171717] inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-[#805A12]" />
                <span>{eventDate || 'To Be Announced'}</span>
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="block text-[11px] uppercase tracking-wider text-[#64748B]">
                Venue
              </span>
              <span className="font-medium text-[#171717] inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
                <span>{venueName || 'To Be Announced'}</span>
              </span>
            </div>
          </div>

          <div className="gold-rule" />

          {/* QR Code */}
          <div className="flex flex-col items-center text-center space-y-3">
            {qrDataUrl ? (
              <div className="p-3 bg-white rounded-[12px] border border-[#E2E8F0] shadow-sm">
                <img
                  src={qrDataUrl}
                  alt={`QR Pass for ${ticketCode || registrationCode}`}
                  width={180}
                  height={180}
                  className="w-44 h-44"
                />
              </div>
            ) : (
              <div className="w-44 h-44 bg-[#F1F5F9] rounded-[12px] animate-pulse" />
            )}
            <p className="text-xs text-[#64748B] max-w-xs">
              Present this secure QR code at the event check-in desk for verification. Do not share
              your pass token publicly.
            </p>
          </div>
        </div>

        {/* Pass Footer */}
        <div className="bg-[#FAFAFA] px-6 py-3 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
          <span>{THEZAR_BRAND.fullName}</span>
          <span className="text-[#805A12] font-medium">{THEZAR_BRAND.techPartner}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 no-print">
        <button
          type="button"
          onClick={handleDownloadPass}
          disabled={!qrDataUrl || downloading}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer min-h-[44px]"
        >
          {downloading ? (
            <Loader2 className="w-4 h-4 text-[#E9B44C] animate-spin" />
          ) : (
            <Download className="w-4 h-4 text-[#E9B44C]" />
          )}
          <span>{downloading ? 'Preparing Ticket...' : 'Download Ticket Pass'}</span>
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] border border-[#E2E8F0] bg-white hover:bg-[#FAFAFA] text-[#292929] text-sm font-semibold transition-colors cursor-pointer min-h-[44px]"
        >
          <Printer className="w-4 h-4" />
          <span>Print / Save PDF Pass</span>
        </button>
      </div>
    </div>
  );
}
