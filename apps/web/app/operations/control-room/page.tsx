'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  Activity,
  Play,
  Pause,
  CheckCircle,
  Users,
  Trophy,
  Clock,
  AlertTriangle,
  RefreshCw,
  QrCode,
  ArrowRight,
  ShieldCheck,
  Crown,
  ChefHat,
  Flame,
} from 'lucide-react';

export default function EventControlRoomPage() {
  const [eventStatus, setEventStatus] = useState<'SCHEDULED' | 'READY' | 'IN_PROGRESS' | 'PAUSED' | 'COMPLETED'>('IN_PROGRESS');
  const [checkedInCount, setCheckedInCount] = useState(38);
  const totalRegistered = 45;
  const activeJudges = 3;
  const [submittedEvaluations, setSubmittedEvaluations] = useState(32);

  // Live timer for active cooking slot
  const [secondsRemaining, setSecondsRemaining] = useState(480); // 8 minutes

  useEffect(() => {
    if (eventStatus !== 'IN_PROGRESS') return;
    const interval = setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [eventStatus]);

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 w-full max-w-full space-y-6 sm:space-y-8 font-sans">
        
        {/* Control Room Header (Royal Velvet & Gold) */}
        <div className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#292929] via-[#292929] to-[#292929] text-white shadow-xl border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs font-mono font-bold text-amber-300 bg-amber-950/80 px-2.5 sm:px-3 py-1 rounded-[6px] border border-amber-400/40 uppercase tracking-wider">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                LIVE EVENT CONTROL ROOM • ARENA SYNCHRONIZATION
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-black tracking-tight text-white">
              Tirunelveli Culinary Auditions – Batch A
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Nellai Grand Convention Center • Preliminary Round 1 • Real-Time Arena Synchronization
            </p>
          </div>

          {/* Master Control Buttons (Touch-Friendly min-h-[44px]) */}
          <div className="flex flex-wrap items-center gap-2 bg-black/50 p-2 rounded-2xl border border-amber-400/30 w-full sm:w-auto relative z-10">
            {eventStatus === 'IN_PROGRESS' ? (
              <button
                onClick={() => setEventStatus('PAUSED')}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-500 text-amber-950 hover:brightness-105 active:scale-95 flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Pause className="w-4 h-4" /> Pause Session
              </button>
            ) : (
              <button
                onClick={() => setEventStatus('IN_PROGRESS')}
                className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:brightness-105 active:scale-95 flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
              >
                <Play className="w-4 h-4" /> Resume Session
              </button>
            )}
            <button
              onClick={() => setEventStatus('COMPLETED')}
              className="flex-1 sm:flex-none min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold bg-[#292929] text-white hover:bg-[#B91C1C] active:scale-95 flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer"
            >
              <CheckCircle className="w-4 h-4" /> Lock &amp; Complete Round
            </button>
          </div>
        </div>

        {/* Live Metrics Grid (2x2 on phone, 4-col on tablet/desktop) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 md:gap-6">
          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Event Status
            </span>
            <div className="text-base sm:text-lg font-heading font-black text-gray-900 flex items-center gap-2">
              <Activity className={`w-4 h-4 ${eventStatus === 'IN_PROGRESS' ? 'text-emerald-600' : 'text-amber-600'}`} />
              {eventStatus}
            </div>
            <span className="text-[10px] sm:text-xs text-gray-500 block">Round 1 Preliminary</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Checked In Gate
            </span>
            <div className="text-xl sm:text-2xl font-heading font-black text-gray-900">
              {checkedInCount} <span className="text-xs font-sans font-normal text-gray-400">/ {totalRegistered}</span>
            </div>
            <span className="text-[10px] sm:text-xs text-emerald-700 font-semibold block">84% Present</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Active Jury Bench
            </span>
            <div className="text-xl sm:text-2xl font-heading font-black text-gray-900">
              {activeJudges} Judges
            </div>
            <span className="text-[10px] sm:text-xs text-amber-800 font-semibold block">Chef Damu &amp; Masters</span>
          </div>

          <div className="p-4 sm:p-5 bg-white rounded-2xl sm:rounded-3xl shadow-sm border border-amber-200/80 space-y-1">
            <span className="text-[10px] sm:text-xs font-bold text-gray-500 uppercase tracking-wider block">
              Evaluations Sealed
            </span>
            <div className="text-xl sm:text-2xl font-heading font-black text-[#292929]">
              {submittedEvaluations} <span className="text-xs font-sans font-normal text-gray-400">Locked</span>
            </div>
            <span className="text-[10px] sm:text-xs text-gray-500 block">Digital Signatures Valid</span>
          </div>
        </div>

        {/* Live Plating Station & Operations Queue (Tablet/iPad takes 2-col or 12-col) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Active Plating Station (Takes lg:col-span-8) */}
          <div className="lg:col-span-8 p-5 sm:p-7 md:p-8 bg-white rounded-3xl shadow-md border border-amber-200/80 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/60 pb-4">
              <div className="flex items-center gap-2.5">
                <Flame className="w-5 h-5 text-[#292929]" />
                <h3 className="font-heading font-black text-gray-900 text-lg sm:text-xl">
                  Live Arena Station #1 (Active Dish Call)
                </h3>
              </div>
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-500 to-yellow-500 text-amber-950 px-3.5 py-1.5 rounded-full font-mono font-bold text-xs sm:text-sm shadow-2xs">
                <Clock className="w-4 h-4 text-amber-950" />
                <span>TIMER: {formatTimer(secondsRemaining)}</span>
              </div>
            </div>

            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-amber-50/70 via-white to-amber-50/70 border border-amber-300 space-y-3 shadow-xs">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-md border border-amber-300 inline-block">
                SLOT #5 • CURRENT CONTESTANT PRESENTING
              </span>
              <h4 className="text-2xl sm:text-3xl font-heading font-black text-gray-900">
                Senthil Kumar
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 font-sans">
                <strong>Signature Dish:</strong> <span className="text-[#292929]">Tirunelveli Special Halwa &amp; Mutton Sukka</span>
              </p>
              <div className="text-xs text-gray-500 pt-2 flex flex-wrap items-center gap-4 font-mono border-t border-amber-200/60">
                <span>Code: <strong className="text-gray-900">THZ-2026-TVL-00001</strong></span>
                <span>District: <strong className="text-gray-900">Tirunelveli</strong></span>
                <span>Call Slot: <strong className="text-gray-900">09:00 AM – 09:15 AM</strong></span>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <span className="text-xs font-heading font-bold text-gray-900 uppercase tracking-wider block">
                Next Upcoming in Batch:
              </span>
              <div className="space-y-2.5">
                <div className="p-3.5 sm:p-4 bg-amber-50/30 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div>
                    <span className="font-mono font-bold text-amber-800 mr-2 bg-amber-100 px-2 py-0.5 rounded">#6</span>
                    <strong className="text-gray-900 font-heading">Ananya Ramesh</strong>
                    <span className="font-mono text-gray-400 text-xs ml-2">(THZ-2026-TVL-00002)</span>
                  </div>
                  <span className="text-gray-600 font-sans text-xs">Karisal Kootu &amp; Thinai Pongal</span>
                </div>
                <div className="p-3.5 sm:p-4 bg-amber-50/30 rounded-2xl border border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
                  <div>
                    <span className="font-mono font-bold text-amber-800 mr-2 bg-amber-100 px-2 py-0.5 rounded">#7</span>
                    <strong className="text-gray-900 font-heading">M. Balakrishnan</strong>
                    <span className="font-mono text-gray-400 text-xs ml-2">(THZ-2026-TVL-00003)</span>
                  </div>
                  <span className="text-gray-600 font-sans text-xs">Nellai Nattu Kozhi Curry</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Ops Shortcuts (Takes lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-6 bg-gradient-to-r from-[#292929] to-[#292929] text-white rounded-3xl border border-amber-500/30 space-y-4 shadow-md">
              <h3 className="font-heading font-bold text-sm text-amber-300 uppercase tracking-wider">
                Operations Quick Links
              </h3>
              <div className="space-y-2 text-xs sm:text-sm font-sans">
                <Link
                  href="/operations/check-in"
                  className="w-full min-h-[44px] p-3 bg-black/40 rounded-xl border border-amber-400/20 hover:border-amber-400/60 flex items-center justify-between font-semibold transition-all hover:bg-black/60"
                >
                  <span className="flex items-center gap-2">
                    <QrCode className="w-4 h-4 text-amber-400" /> Gate Check-In Scanner
                  </span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
                <Link
                  href="/judge/dashboard"
                  className="w-full min-h-[44px] p-3 bg-black/40 rounded-xl border border-amber-400/20 hover:border-amber-400/60 flex items-center justify-between font-semibold transition-all hover:bg-black/60"
                >
                  <span className="flex items-center gap-2">
                    <Trophy className="w-4 h-4 text-amber-400" /> Jury Digital Scorecards
                  </span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
                <Link
                  href="/leaderboard"
                  className="w-full min-h-[44px] p-3 bg-black/40 rounded-xl border border-amber-400/20 hover:border-amber-400/60 flex items-center justify-between font-semibold transition-all hover:bg-black/60"
                >
                  <span className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-amber-400" /> Public Results
                  </span>
                  <ArrowRight className="w-4 h-4 text-amber-400" />
                </Link>
              </div>
            </div>

            <div className="p-6 bg-white rounded-3xl shadow-sm border border-amber-200/80 text-xs sm:text-sm space-y-2 font-sans">
              <span className="font-heading font-bold text-gray-900 block text-sm">
                Control Room Operations Guidelines:
              </span>
              <p className="text-gray-600 leading-relaxed">
                Ensure each contestant reports to the culinary sanitation checkpoint 15 minutes prior to their assigned slot.
                Judges submit digital scorecards directly via the jury portal, and rankings sync in real time.
              </p>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
