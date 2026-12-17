'use client';

import React, { useEffect, useRef, useState } from 'react';
import { QrCode, CheckCircle2, AlertTriangle, XCircle, Camera } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { ThezarEvent } from '@/lib/types';

export default function AdminScannerPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [entryLocation, setEntryLocation] = useState('Main Gate');
  const [manualInput, setManualInput] = useState('');
  const [isManualOverride, setIsManualOverride] = useState(false);
  const [overrideReason, setOverrideReason] = useState('');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [result, setResult] = useState<any>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    fetch('/api/events?scope=admin')
      .then((r) => r.json())
      .then((d) => {
        if (d?.events?.length) {
          setEvents(d.events);
          setSelectedEventId(d.events[0].id);
        }
      });
  }, []);

  const verifyPass = async (payload: { passToken?: string; registrationCode?: string; ticketCode?: string }) => {
    if (!selectedEventId) {
      setResult({ success: false, status: 'EVENT_REQUIRED', message: 'Select an event first.' });
      return;
    }
    const res = await fetch('/api/passes/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: selectedEventId,
        ...payload,
        checkIn: true,
        entryLocation,
        isManualOverride,
        overrideReason: overrideReason || undefined,
      }),
    });
    const data = await res.json();
    setResult(data);
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = manualInput.trim();
    if (!val) return;
    if (val.startsWith('THZPASS_')) {
      await verifyPass({ passToken: val });
    } else if (val.toUpperCase().startsWith('TKT-')) {
      await verifyPass({ ticketCode: val });
    } else {
      await verifyPass({ registrationCode: val });
    }
  };

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: any = null;

    async function startCamera() {
      if (!cameraActive) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        if ('BarcodeDetector' in window) {
          const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
          timer = setInterval(async () => {
            if (!videoRef.current) return;
            try {
              const codes = await detector.detect(videoRef.current);
              if (codes?.[0]?.rawValue) {
                setCameraActive(false);
                await verifyPass({ passToken: codes[0].rawValue });
              }
            } catch {}
          }, 500);
        } else {
          setCameraError(
            'Camera QR auto-detection is not supported in this browser. Use manual ID lookup below.'
          );
        }
      } catch {
        setCameraError('Camera unavailable or permission denied. Use manual ID verification below.');
        setCameraActive(false);
      }
    }

    startCamera();
    return () => {
      if (timer) clearInterval(timer);
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [cameraActive]);

  return (
    <AdminShell>
      <div className="space-y-6 max-w-2xl">
        <div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
            MULTI-EVENT GATE CONTROL
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
            QR Pass Scanner &amp; Check-In
          </h1>
        </div>

        {/* Event & Session Selection (Required Before Scanning) */}
        <div className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#171717]">Select Active Event *</label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm bg-white"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.name} ({ev.code})
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-[#171717]">Entry Gate / Session</label>
            <input
              value={entryLocation}
              onChange={(e) => setEntryLocation(e.target.value)}
              className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
          </div>
        </div>

        {/* Camera Scanner */}
        <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
              <QrCode className="w-5 h-5 text-[#805A12]" />
              <span>Camera QR Verification</span>
            </h2>
            <button
              type="button"
              onClick={() => {
                setCameraError(null);
                setCameraActive((p) => !p);
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer min-h-[40px] transition-colors"
            >
              <Camera className="w-4 h-4 text-[#E9B44C]" />
              <span>{cameraActive ? 'Stop Camera' : 'Start Camera'}</span>
            </button>
          </div>
          {cameraError && <p className="text-xs text-[#B45309] bg-[#FEF3C7] p-3 rounded-[8px] border border-[#B45309]/25">{cameraError}</p>}
          {cameraActive && <video ref={videoRef} className="w-full max-h-72 rounded-[10px] bg-black object-cover" playsInline muted />}
        </div>

        {/* Manual Lookup & Audited Override */}
        <form onSubmit={handleManualSubmit} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#171717]">
            Manual Ticket / Registration ID Check-In
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Enter THZ-..., TKT-..., or THZPASS_..."
              className="flex-1 px-3.5 py-2.5 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-mono"
            />
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold min-h-[44px] cursor-pointer transition-colors"
            >
              Verify &amp; Check In
            </button>
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-2">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer">
              <input
                type="checkbox"
                checked={isManualOverride}
                onChange={(e) => setIsManualOverride(e.target.checked)}
                className="accent-[#292929]"
              />
              <span>Audited Manual Override (if registration pending confirmation)</span>
            </label>
            {isManualOverride && (
              <input
                placeholder="Mandatory documented reason for manual override *"
                value={overrideReason}
                onChange={(e) => setOverrideReason(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#B45309]/50 text-xs focus:outline-none"
              />
            )}
          </div>
        </form>

        {/* Verification Status Banner */}
        {result && (
          <div
            role="status"
            className={`p-5 rounded-[12px] border-2 space-y-2 ${
              result.success
                ? 'bg-[#DCFCE7] border-[#15803D] text-[#15803D]'
                : result.status === 'ALREADY_CHECKED_IN'
                ? 'bg-[#FEF3C7] border-[#B45309] text-[#B45309]'
                : 'bg-[#FEE2E2] border-[#DC2626] text-[#DC2626]'
            }`}
          >
            <div className="flex items-center gap-2 font-heading text-lg font-bold">
              {result.success ? (
                <CheckCircle2 className="w-6 h-6" />
              ) : result.status === 'ALREADY_CHECKED_IN' ? (
                <AlertTriangle className="w-6 h-6" />
              ) : (
                <XCircle className="w-6 h-6" />
              )}
              <span>{result.status}: {result.message}</span>
            </div>
            {result.registration && (
              <p className="text-sm text-[#171717]">
                <strong>{result.registration.fullName}</strong> ({result.registration.registrationCode})
              </p>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
