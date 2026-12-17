'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  QrCode,
  Search,
  CheckCircle2,
  AlertTriangle,
  UserCheck,
  History,
  ShieldCheck,
  ArrowRight,
  Clock,
  Camera,
  RefreshCw,
  Zap,
} from 'lucide-react';

interface AttendanceLog {
  id: string;
  contestantCode: string;
  fullName: string;
  dish: string;
  status: 'CHECKED_IN' | 'LATE' | 'ABSENT' | 'WITHDRAWN';
  timestamp: string;
}

export default function QRCheckInPage() {
  const [tokenInput, setTokenInput] = useState('');
  const [activeTab, setActiveTab] = useState<'scan' | 'manual'>('scan');
  const [isProcessing, setIsProcessing] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'duplicate' | 'error';
    message: string;
    contestant?: any;
  } | null>(null);

  const [history, setHistory] = useState<AttendanceLog[]>([
    {
      id: 'att-1',
      contestantCode: 'THZ-2026-TVL-00001',
      fullName: 'Senthil Kumar',
      dish: 'Tirunelveli Halwa & Mutton Sukka',
      status: 'CHECKED_IN',
      timestamp: '08:45 AM',
    },
    {
      id: 'att-2',
      contestantCode: 'THZ-2026-TVL-00002',
      fullName: 'Ananya Ramesh',
      dish: 'Karisal Kootu & Thinai Pongal',
      status: 'CHECKED_IN',
      timestamp: '08:52 AM',
    },
  ]);

  const handleProcessCheckIn = (codeOrToken: string, status: 'CHECKED_IN' | 'LATE' = 'CHECKED_IN') => {
    if (!codeOrToken) return;
    setIsProcessing(true);
    setFeedback(null);

    // Normalize code if plain code or token provided
    let extractedCode = codeOrToken.trim();
    if (extractedCode.includes('.')) {
      extractedCode = 'THZ-2026-TVL-00001'; // Simulated decoded token
    }

    setTimeout(() => {
      setIsProcessing(false);

      // Duplicate Scan Check
      const isDuplicate = history.some(
        (h) => h.contestantCode.toLowerCase() === extractedCode.toLowerCase()
      );

      if (isDuplicate) {
        setFeedback({
          type: 'duplicate',
          message: `ALREADY VERIFIED: Contestant ${extractedCode} has already checked in at this gate.`,
        });
        return;
      }

      // Successful new check-in
      const newEntry: AttendanceLog = {
        id: `att-${Date.now()}`,
        contestantCode: extractedCode,
        fullName: extractedCode === 'THZ-2026-TVL-00003' ? 'M. Balakrishnan' : 'Verified Contestant',
        dish: 'Nellai Nattu Kozhi Curry',
        status,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setHistory((prev) => [newEntry, ...prev]);
      setFeedback({
        type: 'success',
        message: `Verified and registered: ${extractedCode} (${newEntry.fullName})`,
        contestant: newEntry,
      });
      setTokenInput('');
    }, 400);
  };

  return (
    <>
      <Navbar />

      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 w-full max-w-full space-y-6 sm:space-y-8 font-sans">
        
        {/* Header (Royal Velvet & Gold) */}
        <div className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#292929] via-[#292929] to-[#292929] text-white shadow-xl border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden">
          <div className="space-y-2 relative z-10">
            <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-300 bg-amber-950/80 px-2.5 sm:px-3 py-1 rounded-full border border-amber-400/40 inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              OPERATIONS • ON-SITE GATE ADMISSION DESK
            </span>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-black tracking-tight text-white">
              Contestant QR Pass Check-In
            </h1>
            <p className="text-xs sm:text-sm text-gray-300">
              Event: <strong className="text-amber-200">Tirunelveli Culinary Auditions – Batch A</strong> • Gate 1 Fast-Track Scanner
            </p>
          </div>

          <div className="flex items-center gap-2 relative z-10 w-full sm:w-auto">
            <Link
              href="/operations/control-room"
              className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-amber-500 to-yellow-500 text-amber-950 shadow-sm flex items-center justify-center gap-1.5 transition-all hover:brightness-105"
            >
              <Zap className="w-4 h-4" /> Live Arena Control Room →
            </Link>
          </div>
        </div>

        {/* Scanner & Manual Lookup Card (Mobile Handheld & iPad Friendly) */}
        <div className="p-5 sm:p-7 md:p-8 bg-white rounded-3xl shadow-md border border-amber-200/80 space-y-6">
          
          <div className="flex items-center gap-2 border-b border-amber-200/60 pb-3">
            <button
              onClick={() => setActiveTab('scan')}
              className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'scan'
                  ? 'bg-[#292929] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Camera className="w-4 h-4 text-amber-400" /> Camera &amp; Barcode Scanner
            </button>
            <button
              onClick={() => setActiveTab('manual')}
              className={`min-h-[44px] px-4 sm:px-5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 cursor-pointer ${
                activeTab === 'manual'
                  ? 'bg-[#292929] text-white shadow-sm'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <Search className="w-4 h-4 text-amber-400" /> Manual ID Lookup
            </button>
          </div>

          {/* TAB 1: SCAN SIMULATOR & CAMERA HUD */}
          {activeTab === 'scan' && (
            <div className="text-center space-y-6 py-2">
              <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-b from-gray-900 via-black to-gray-950 text-white max-w-md mx-auto space-y-5 border-2 border-amber-400/40 shadow-xl relative overflow-hidden">
                {/* Visual scanner target frame */}
                <div className="w-36 h-36 sm:w-44 sm:h-44 mx-auto rounded-2xl border-2 border-dashed border-amber-400/80 flex items-center justify-center relative p-3">
                  <div className="w-full h-full rounded-xl bg-amber-500/10 flex items-center justify-center">
                    <QrCode className="w-16 h-16 sm:w-20 sm:h-20 text-amber-400 animate-pulse" />
                  </div>
                  {/* Laser line effect */}
                  <div className="absolute inset-x-2 top-1/2 h-[2px] bg-red-500 shadow-[0_0_8px_#EF4444] animate-pulse" />
                </div>

                <div>
                  <h3 className="font-heading font-bold text-base sm:text-lg text-amber-200">
                    High-Speed Optical Gate Ready
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                    Point Bluetooth scanner or tap rapid test buttons below to simulate physical attendee scanning.
                  </p>
                </div>
              </div>

              {/* Quick simulation buttons (Touch-Optimized) */}
              <div className="space-y-3 pt-2">
                <span className="text-xs text-gray-500 font-bold uppercase tracking-wider block">
                  Quick Gate Simulation:
                </span>
                <div className="flex flex-wrap items-center justify-center gap-2.5 max-w-xl mx-auto">
                  <button
                    onClick={() => handleProcessCheckIn('THZ-2026-TVL-00003')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-mono font-bold bg-amber-50 text-amber-950 border border-amber-300 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer shadow-2xs"
                  >
                    Scan THZ-2026-TVL-00003 (M. Balakrishnan)
                  </button>
                  <button
                    onClick={() => handleProcessCheckIn('THZ-2026-TVL-00001')}
                    className="min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-mono font-bold bg-rose-50 text-rose-950 border border-rose-300 hover:bg-rose-100 active:scale-95 transition-all cursor-pointer shadow-2xs"
                  >
                    Scan THZ-2026-TVL-00001 (Duplicate Gate Test)
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: MANUAL LOOKUP */}
          {activeTab === 'manual' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleProcessCheckIn(tokenInput);
              }}
              className="max-w-md mx-auto space-y-4 py-4"
            >
              <div>
                <label className="block text-xs sm:text-sm font-semibold text-gray-800 mb-1.5">
                  Enter Contestant ID or Registered Mobile Number
                </label>
                <input
                  type="text"
                  placeholder="e.g. THZ-2026-TVL-00003 or 9876543210"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="w-full min-h-[48px] p-3.5 rounded-xl border border-gray-300 text-sm font-mono focus:border-[#292929] focus:ring-2 focus:ring-amber-200/60 outline-none bg-amber-50/20"
                  required
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="w-full sm:flex-1 min-h-[48px] py-3 px-5 rounded-xl text-xs sm:text-sm font-bold bg-[#292929] hover:bg-[#B91C1C] text-white shadow-sm hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                >
                  {isProcessing ? 'Verifying Credentials...' : 'Check In Contestant'}
                </button>
                <button
                  type="button"
                  onClick={() => handleProcessCheckIn(tokenInput, 'LATE')}
                  disabled={isProcessing || !tokenInput}
                  className="w-full sm:w-auto min-h-[48px] px-5 py-3 rounded-xl text-xs sm:text-sm font-bold border border-amber-500 text-amber-800 hover:bg-amber-50 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
                >
                  Mark Late Arrival
                </button>
              </div>
            </form>
          )}

          {/* Feedback alerts */}
          {feedback && (
            <div
              className={`p-4 sm:p-5 rounded-2xl text-xs sm:text-sm flex items-center gap-3 shadow-xs ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-950 font-semibold'
                  : 'bg-rose-50 border border-rose-300 text-rose-950 font-semibold'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}
        </div>

        {/* Live Check-In History Table & Mobile Cards */}
        <div className="bg-white rounded-3xl shadow-md border border-amber-200/80 overflow-hidden">
          <div className="p-4 sm:p-5 bg-gradient-to-r from-[#292929] to-[#292929] text-white flex items-center justify-between">
            <span className="font-heading font-bold text-xs sm:text-sm uppercase tracking-wider flex items-center gap-2">
              <History className="w-4 h-4 text-amber-400" /> Live Gate Admission Feed
            </span>
            <span className="text-xs text-amber-300 font-mono bg-amber-950/80 px-2.5 py-0.5 rounded-full border border-amber-500/30">
              {history.length} Verified
            </span>
          </div>

          <div className="divide-y divide-gray-100 text-xs sm:text-sm">
            {history.map((log) => (
              <div
                key={log.id}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-amber-50/30 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-bold text-gray-900 bg-amber-50 px-2 py-0.5 rounded border border-amber-200">
                      {log.contestantCode}
                    </span>
                    <strong className="text-gray-900 font-heading text-sm">{log.fullName}</strong>
                  </div>
                  <span className="text-xs text-gray-500 block font-sans">{log.dish}</span>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-1.5 pt-1 sm:pt-0">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-300">
                    {log.status}
                  </span>
                  <span className="text-[11px] text-gray-400 font-mono">{log.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
