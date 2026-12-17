'use client';

import React, { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import {
  Trophy,
  Award,
  CheckCircle2,
  Lock,
  MessageSquare,
  AlertCircle,
  ChevronRight,
  Plus,
  Minus,
  Crown,
  ChefHat,
  Users,
  ShieldCheck,
} from 'lucide-react';

interface AssignedContestant {
  registrationId: string;
  contestantCode: string;
  fullName: string;
  dish: string;
  status: 'PENDING' | 'SUBMITTED';
  submittedTotal?: number;
}

export default function JudgesPortalPage() {
  const [contestants, setContestants] = useState<AssignedContestant[]>([
    {
      registrationId: 'reg-01',
      contestantCode: 'THZ-2026-TVL-00001',
      fullName: 'Senthil Kumar',
      dish: 'Tirunelveli Halwa & Mutton Sukka',
      status: 'SUBMITTED',
      submittedTotal: 94.5,
    },
    {
      registrationId: 'reg-02',
      contestantCode: 'THZ-2026-TVL-00002',
      fullName: 'Ananya Ramesh',
      dish: 'Karisal Kootu & Thinai Pongal',
      status: 'PENDING',
    },
    {
      registrationId: 'reg-03',
      contestantCode: 'THZ-2026-TVL-00003',
      fullName: 'M. Balakrishnan',
      dish: 'Nellai Nattu Kozhi Curry',
      status: 'PENDING',
    },
  ]);

  const [selectedContestant, setSelectedContestant] = useState<AssignedContestant>(contestants[1]);

  // Scoring rubric state for active candidate (Tirunelveli Cooking Pilot)
  const [scores, setScores] = useState({
    taste: 28, // Max 30
    presentation: 18, // Max 20
    creativity: 19, // Max 20
    hygiene: 14, // Max 15
    time: 14, // Max 15
  });

  const [comments, setComments] = useState('Excellent spice balance and authentic heritage preparation.');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  const totalScore = Number(
    (scores.taste + scores.presentation + scores.creativity + scores.hygiene + scores.time).toFixed(1)
  );

  const adjustScore = (criterion: keyof typeof scores, delta: number, max: number) => {
    if (selectedContestant.status === 'SUBMITTED') return;
    setScores((prev) => {
      const nextVal = Math.min(max, Math.max(0, Number((prev[criterion] + delta).toFixed(1))));
      return { ...prev, [criterion]: nextVal };
    });
  };

  const handleSubmitScorecard = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setSubmissionSuccess(true);

      // Lock scorecard
      setContestants((prev) =>
        prev.map((c) =>
          c.contestantCode === selectedContestant.contestantCode
            ? { ...c, status: 'SUBMITTED', submittedTotal: totalScore }
            : c
        )
      );

      setSelectedContestant((prev) => ({
        ...prev,
        status: 'SUBMITTED',
        submittedTotal: totalScore,
      }));
    }, 500);
  };

  const isCurrentLocked = selectedContestant.status === 'SUBMITTED';

  return (
    <>
      <Navbar />

      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6 md:px-8 lg:px-12 xl:px-16 w-full max-w-full space-y-6 sm:space-y-8 font-sans">
        {/* Judge Header (Royal Velvet & Gold) */}
        <div className="p-5 sm:p-7 md:p-8 rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#292929] via-[#292929] to-[#292929] text-white shadow-xl border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden">
          {/* Subtle gold glow accent */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

          <div className="space-y-2 relative z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] sm:text-xs font-mono font-bold text-amber-300 bg-amber-950/80 px-2.5 sm:px-3 py-1 rounded-full border border-amber-400/40 flex items-center gap-1.5 shadow-2xs">
                <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                OFFICIAL JURY PORTAL • CONFIDENTIAL SCORECARDS
              </span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/60 px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Sealed Protocol
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl md:text-3xl font-heading font-black tracking-tight text-white">
              Chef S. Damodharan <span className="text-amber-400 text-lg sm:text-xl font-normal">(Jury Bench #1)</span>
            </h1>
            <p className="text-xs text-gray-300 leading-relaxed max-w-2xl">
              Assigned Arena: <strong className="text-amber-200">Tirunelveli Culinary Auditions – Batch A</strong> • Nellai Grand Convention Center &amp; Culinary Arena
            </p>
          </div>

          <div className="p-3.5 sm:p-4 bg-black/40 backdrop-blur-md rounded-2xl border border-amber-400/25 text-left md:text-right w-full md:w-auto relative z-10 flex md:flex-col items-center md:items-end justify-between md:justify-center gap-2">
            <div>
              <span className="text-[11px] text-gray-400 block font-medium">Jury Authority:</span>
              <span className="font-bold font-heading text-amber-300 text-xs sm:text-sm block">
                Cryptographically Sealed
              </span>
            </div>
            <div className="text-[10px] text-amber-200/80 font-mono px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/20">
              TAMIL NADU 2026
            </div>
          </div>
        </div>

        {/* Scoring Workplace Grid (Optimized for iPad 768px-1024px & Mobile < 768px) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 sm:gap-6 lg:gap-8 items-start">
          
          {/* Left Column: Assigned Contestants Queue (Tablet takes md:col-span-4 lg:col-span-4 xl:col-span-3) */}
          <div className="md:col-span-4 lg:col-span-4 xl:col-span-3 space-y-3 sm:space-y-4">
            <div className="p-3.5 sm:p-4 bg-gradient-to-r from-[#292929] to-[#292929] text-white rounded-2xl border border-amber-500/30 flex items-center justify-between shadow-xs">
              <div className="flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-heading font-bold uppercase tracking-wider">Candidate Queue</span>
              </div>
              <span className="text-xs text-amber-300 font-bold font-mono bg-amber-950/80 px-2 py-0.5 rounded-full border border-amber-500/30">
                {contestants.length} Assigned
              </span>
            </div>

            {/* Candidates list: Horizontal swipe on small mobile, vertical cards on iPad & Desktop */}
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-visible pb-2 md:pb-0 scrollbar-none">
              {contestants.map((c) => {
                const isSelected = c.contestantCode === selectedContestant.contestantCode;
                const isLocked = c.status === 'SUBMITTED';
                return (
                  <button
                    key={c.contestantCode}
                    onClick={() => {
                      setSelectedContestant(c);
                      setSubmissionSuccess(false);
                    }}
                    className={`w-[270px] sm:w-[300px] md:w-full flex-shrink-0 p-4 rounded-2xl border text-left transition-all space-y-2 cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-gradient-to-br from-amber-50/90 to-yellow-50/60 shadow-md ring-2 ring-amber-400/40'
                        : 'border-amber-200/70 bg-white hover:border-amber-400/60 hover:bg-amber-50/30 shadow-2xs'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-bold text-gray-900 bg-white px-2 py-0.5 rounded border border-gray-200 shadow-2xs">
                        {c.contestantCode}
                      </span>
                      {isLocked ? (
                        <span className="text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-300 flex items-center gap-1">
                          <Lock className="w-3 h-3 text-emerald-700" /> Sealed ({c.submittedTotal})
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full border border-amber-300">
                          Pending
                        </span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-heading font-bold text-gray-900 text-sm truncate">{c.fullName}</h4>
                      <p className="text-xs text-gray-600 truncate mt-0.5 font-sans">{c.dish}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Dynamic Scorecard (Tablet takes md:col-span-8 lg:col-span-8 xl:col-span-9) */}
          <div className="md:col-span-8 lg:col-span-8 xl:col-span-9 space-y-6">
            <div className="p-5 sm:p-7 md:p-8 bg-white rounded-3xl shadow-md border border-amber-200/80 space-y-6">
              
              {/* Candidate Info Strip */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-200/60 pb-5">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-md border border-amber-300 inline-block">
                    {selectedContestant.contestantCode}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-heading font-black text-gray-900">
                    {selectedContestant.fullName}
                  </h2>
                  <p className="text-xs sm:text-sm text-gray-600 font-sans">
                    Signature Dish: <strong className="text-[#292929]">{selectedContestant.dish}</strong>
                  </p>
                </div>

                <div className="text-left sm:text-right bg-gradient-to-br from-amber-50 to-yellow-50 p-4 rounded-2xl border border-amber-200/80 shadow-2xs">
                  <span className="text-[11px] text-amber-900 block font-bold uppercase tracking-wider">
                    Total Scorecard
                  </span>
                  <div className="text-3xl sm:text-4xl font-heading font-black text-[#292929]">
                    {isCurrentLocked ? selectedContestant.submittedTotal : totalScore}
                    <span className="text-sm font-sans font-medium text-gray-500"> / 100</span>
                  </div>
                </div>
              </div>

              {/* Locked Warning */}
              {isCurrentLocked && (
                <div className="p-4 bg-emerald-50/90 border border-emerald-300 text-emerald-900 text-xs sm:text-sm rounded-2xl flex items-center gap-3 shadow-2xs">
                  <div className="w-8 h-8 rounded-full bg-emerald-200 flex items-center justify-center flex-shrink-0">
                    <Lock className="w-4 h-4 text-emerald-800" />
                  </div>
                  <div>
                    <strong className="block font-semibold">Evaluation Cryptographically Sealed</strong>
                    <span className="text-gray-600 text-xs">
                      Per competition integrity rules, scorecards cannot be altered after lock.
                    </span>
                  </div>
                </div>
              )}

              {/* Scoring Form with Touch Steppers for iPad & Mobile */}
              <form onSubmit={handleSubmitScorecard} className="space-y-5 sm:space-y-6">
                
                {/* 1. Taste & Flavor (Max 30) */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/40 rounded-2xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong className="text-gray-900 font-heading text-sm sm:text-base block">
                        1. Taste &amp; Flavor Harmony
                      </strong>
                      <span className="text-xs text-gray-500 font-sans">
                        Balance of seasoning, authenticity, aroma, and regional heritage
                      </span>
                    </div>
                    <span className="font-mono font-black text-[#292929] text-base sm:text-lg">
                      {scores.taste} <span className="text-xs font-normal text-gray-500">/ 30 Pts</span>
                    </span>
                  </div>

                  {/* Slider + Touch Stepper Buttons (Ergonomic for iPad & Mobile) */}
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('taste', -0.5, 30)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Decrease taste score"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={30}
                      step={0.5}
                      disabled={isCurrentLocked}
                      value={scores.taste}
                      onChange={(e) => setScores({ ...scores, taste: parseFloat(e.target.value) })}
                      className="w-full accent-[#292929] cursor-pointer h-2 bg-gray-200 rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('taste', 0.5, 30)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Increase taste score"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 2. Presentation (Max 20) */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/40 rounded-2xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong className="text-gray-900 font-heading text-sm sm:text-base block">
                        2. Presentation &amp; Plating
                      </strong>
                      <span className="text-xs text-gray-500 font-sans">
                        Visual balance, color harmony, cleanliness, and aesthetic plating
                      </span>
                    </div>
                    <span className="font-mono font-black text-[#292929] text-base sm:text-lg">
                      {scores.presentation} <span className="text-xs font-normal text-gray-500">/ 20 Pts</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('presentation', -0.5, 20)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Decrease presentation score"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={0.5}
                      disabled={isCurrentLocked}
                      value={scores.presentation}
                      onChange={(e) => setScores({ ...scores, presentation: parseFloat(e.target.value) })}
                      className="w-full accent-[#292929] cursor-pointer h-2 bg-gray-200 rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('presentation', 0.5, 20)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Increase presentation score"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 3. Creativity (Max 20) */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/40 rounded-2xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong className="text-gray-900 font-heading text-sm sm:text-base block">
                        3. Creativity &amp; Originality
                      </strong>
                      <span className="text-xs text-gray-500 font-sans">
                        Unique spice twist, traditional recipe adaptation, and innovation
                      </span>
                    </div>
                    <span className="font-mono font-black text-[#292929] text-base sm:text-lg">
                      {scores.creativity} <span className="text-xs font-normal text-gray-500">/ 20 Pts</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('creativity', -0.5, 20)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Decrease creativity score"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={20}
                      step={0.5}
                      disabled={isCurrentLocked}
                      value={scores.creativity}
                      onChange={(e) => setScores({ ...scores, creativity: parseFloat(e.target.value) })}
                      className="w-full accent-[#292929] cursor-pointer h-2 bg-gray-200 rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('creativity', 0.5, 20)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Increase creativity score"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 4. Hygiene & Kitchen Safety (Max 15) */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/40 rounded-2xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong className="text-gray-900 font-heading text-sm sm:text-base block">
                        4. Hygiene &amp; Kitchen Safety
                      </strong>
                      <span className="text-xs text-gray-500 font-sans">
                        Station sanitation, clean prep utensils, food safety, and uniform
                      </span>
                    </div>
                    <span className="font-mono font-black text-[#292929] text-base sm:text-lg">
                      {scores.hygiene} <span className="text-xs font-normal text-gray-500">/ 15 Pts</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('hygiene', -0.5, 15)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Decrease hygiene score"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={15}
                      step={0.5}
                      disabled={isCurrentLocked}
                      value={scores.hygiene}
                      onChange={(e) => setScores({ ...scores, hygiene: parseFloat(e.target.value) })}
                      className="w-full accent-[#292929] cursor-pointer h-2 bg-gray-200 rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('hygiene', 0.5, 15)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Increase hygiene score"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* 5. Time Management (Max 15) */}
                <div className="p-4 sm:p-5 bg-gradient-to-r from-amber-50/40 via-white to-amber-50/40 rounded-2xl border border-amber-200/80 space-y-3 shadow-2xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <strong className="text-gray-900 font-heading text-sm sm:text-base block">
                        5. Time Management &amp; Punctuality
                      </strong>
                      <span className="text-xs text-gray-500 font-sans">
                        Punctual prep and presentation within 15-minute call window
                      </span>
                    </div>
                    <span className="font-mono font-black text-[#292929] text-base sm:text-lg">
                      {scores.time} <span className="text-xs font-normal text-gray-500">/ 15 Pts</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('time', -0.5, 15)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Decrease time score"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={15}
                      step={0.5}
                      disabled={isCurrentLocked}
                      value={scores.time}
                      onChange={(e) => setScores({ ...scores, time: parseFloat(e.target.value) })}
                      className="w-full accent-[#292929] cursor-pointer h-2 bg-gray-200 rounded-lg"
                    />
                    <button
                      type="button"
                      disabled={isCurrentLocked}
                      onClick={() => adjustScore('time', 0.5, 15)}
                      className="w-10 h-10 rounded-xl bg-white border border-gray-300 hover:border-amber-500 text-gray-700 flex items-center justify-center active:scale-95 disabled:opacity-40 cursor-pointer shadow-2xs flex-shrink-0"
                      aria-label="Increase time score"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Confidential Jury Commentary */}
                <div className="space-y-2 text-xs sm:text-sm">
                  <label className="font-heading font-bold text-gray-900 block">
                    Confidential Jury Commentary &amp; Technique Notes
                  </label>
                  <textarea
                    rows={3}
                    disabled={isCurrentLocked}
                    value={comments}
                    onChange={(e) => setComments(e.target.value)}
                    className="w-full p-3.5 sm:p-4 rounded-xl border border-gray-300 focus:border-[#292929] focus:ring-2 focus:ring-amber-200/60 outline-none text-xs sm:text-sm font-sans bg-amber-50/20"
                    placeholder="Observations on taste balance, spice integration, texture, and recommendations..."
                  />
                </div>

                {/* Submit / Confirm Action (Touch-friendly minimum 48px height) */}
                {!isCurrentLocked && (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full min-h-[50px] py-3.5 sm:py-4 px-6 rounded-2xl font-heading font-black text-sm sm:text-base bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-amber-950 shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer border border-amber-300"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="w-4 h-4 border-2 border-amber-950 border-t-transparent rounded-full animate-spin" />
                        Sealing Evaluation Cryptographically...
                      </>
                    ) : (
                      <>
                        Confirm &amp; Lock Scorecard ({totalScore} / 100 Pts)
                        <Lock className="w-4 h-4 text-amber-950" />
                      </>
                    )}
                  </button>
                )}
              </form>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
