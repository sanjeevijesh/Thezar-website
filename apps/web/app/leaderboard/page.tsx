'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Trophy, Medal, Filter, CheckCircle2, ShieldCheck } from 'lucide-react';
import { TAMIL_NADU_DISTRICTS } from '@thezar/shared';

interface LeaderboardItem {
  rank: number;
  contestantCode: string;
  fullName: string;
  district: string;
  category: string;
  aggregateScore: number;
  awardTitle?: string;
  isQualified: boolean;
}

const mockPublishedLeaderboard: LeaderboardItem[] = [
  {
    rank: 1,
    contestantCode: 'THZ-2026-TVL-00001',
    fullName: 'Senthil Kumar',
    district: 'Tirunelveli',
    category: 'Culinary Arts & Cooking',
    aggregateScore: 94.5,
    awardTitle: 'Audition Top Scorer',
    isQualified: true,
  },
  {
    rank: 2,
    contestantCode: 'THZ-2026-TVL-00002',
    fullName: 'Ananya Ramesh',
    district: 'Tirunelveli',
    category: 'Culinary Arts & Cooking',
    aggregateScore: 91.5,
    awardTitle: 'Second Place Qualifier',
    isQualified: true,
  },
  {
    rank: 3,
    contestantCode: 'THZ-2026-TVL-00003',
    fullName: 'M. Balakrishnan',
    district: 'Tirunelveli',
    category: 'Culinary Arts & Cooking',
    aggregateScore: 88.0,
    isQualified: true,
  },
  {
    rank: 4,
    contestantCode: 'THZ-2026-TVL-00004',
    fullName: 'Kavitha Shanmugam',
    district: 'Tirunelveli',
    category: 'Culinary Arts & Cooking',
    aggregateScore: 85.5,
    isQualified: true,
  },
  {
    rank: 5,
    contestantCode: 'THZ-2026-TVL-00005',
    fullName: 'Meenakshi Sundaram',
    district: 'Tirunelveli',
    category: 'Culinary Arts & Cooking',
    aggregateScore: 82.0,
    isQualified: true,
  },
];

export default function LeaderboardPage() {
  const [selectedCategory, setSelectedCategory] = useState('cooking');
  const [selectedDistrict, setSelectedDistrict] = useState('tirunelveli');
  const [selectedRound, setSelectedRound] = useState('1');

  return (
    <>
      <Navbar />

      <main className="flex-1 py-16 px-3.5 sm:px-6 lg:px-10 xl:px-14 w-full space-y-10">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-thezar-gold bg-thezar-charcoal px-3 py-1 rounded-full border border-thezar-gold/30">
            Official Standings
          </span>
          <h1 className="text-4xl font-extrabold text-thezar-navy">Public Leaderboard & Results</h1>
          <p className="text-sm text-gray-600">
            Verified scores signed off by the Result Approver and published by Thezar Competition Authority.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 bg-white rounded-2xl shadow-card-elevated border border-gray-100">
          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">சமையல் பிரிவு (Category)</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-thezar-navy focus:outline-none focus:border-thezar-gold"
            >
              <option value="traditional">பாரம்பரிய நாட்டு சமையல் (Traditional)</option>
              <option value="chettinad">செட்டிநாடு &amp; கொங்கு ஸ்பெஷல் (Regional)</option>
              <option value="virundhu">அறுசுவை விருந்து &amp; பிரியாணி (Grand Feast)</option>
              <option value="millets">சிறு தானியங்கள் &amp; பலகாரங்கள் (Millets &amp; Sweets)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">District</label>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-thezar-navy focus:outline-none focus:border-thezar-gold"
            >
              <option value="all">All 38 Districts (Statewide)</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.code} value={d.slug}>
                  {d.name} ({d.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">Round</label>
            <select
              value={selectedRound}
              onChange={(e) => setSelectedRound(e.target.value)}
              className="w-full p-2.5 rounded-lg border border-gray-200 text-sm font-semibold text-thezar-navy focus:outline-none focus:border-thezar-gold"
            >
              <option value="1">Round 1 - Preliminary Audition</option>
              <option value="2">Round 2 - District Semi-Final</option>
              <option value="3">Round 3 - District Final</option>
              <option value="4">Round 4 - State Grand Finale</option>
            </select>
          </div>
        </div>

        {/* Results Presentation (Adaptive Mobile Cards & Desktop Table) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-card-elevated border border-gray-100 overflow-hidden">
          <div className="p-4 sm:p-5 bg-thezar-navy text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-thezar-gold flex-shrink-0" />
              <span className="font-bold text-sm">
                Tirunelveli District – Preliminary Audition Results
              </span>
            </div>
            <span className="text-xs bg-thezar-gold/20 text-thezar-gold px-2.5 py-1 rounded-full font-semibold border border-thezar-gold/30 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Official Verified Results
            </span>
          </div>

          {/* MOBILE CARD VIEW (< sm) */}
          <div className="sm:hidden divide-y divide-gray-100">
            {mockPublishedLeaderboard.map((item) => (
              <div key={item.contestantCode} className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    {item.rank === 1 && (
                      <span className="w-7 h-7 rounded-full gold-gradient text-thezar-navy font-black flex items-center justify-center text-xs shadow-gold-glow">
                        1
                      </span>
                    )}
                    {item.rank === 2 && (
                      <span className="w-7 h-7 rounded-full bg-gray-300 text-thezar-navy font-bold flex items-center justify-center text-xs">
                        2
                      </span>
                    )}
                    {item.rank === 3 && (
                      <span className="w-7 h-7 rounded-full bg-amber-700 text-white font-bold flex items-center justify-center text-xs">
                        3
                      </span>
                    )}
                    {item.rank > 3 && (
                      <span className="w-7 h-7 rounded-full bg-gray-100 text-gray-500 font-bold flex items-center justify-center text-xs">
                        {item.rank}
                      </span>
                    )}
                    <div>
                      <h3 className="font-bold text-thezar-navy text-sm">{item.fullName}</h3>
                      <span className="text-[11px] font-mono text-gray-400">{item.contestantCode}</span>
                    </div>
                  </div>

                  <div className="text-right">
                    <span className="font-mono font-black text-lg text-thezar-navy block">
                      {item.aggregateScore.toFixed(1)}
                    </span>
                    <span className="text-[10px] text-gray-400">Score / 100</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-gray-500 pt-1">
                  <span>{item.category}</span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-thezar-success bg-emerald-50 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Qualified
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* DESKTOP & TABLET TABLE VIEW (sm+) */}
          <div className="hidden sm:block overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 text-gray-500 text-xs uppercase border-b border-gray-100">
                <tr>
                  <th className="px-6 py-4 font-semibold">Rank</th>
                  <th className="px-6 py-4 font-semibold">Contestant</th>
                  <th className="px-6 py-4 font-semibold">District</th>
                  <th className="px-6 py-4 font-semibold">Category</th>
                  <th className="px-6 py-4 font-semibold text-right">Score</th>
                  <th className="px-6 py-4 font-semibold text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-thezar-navy font-medium">
                {mockPublishedLeaderboard.map((item) => (
                  <tr key={item.contestantCode} className="hover:bg-thezar-cream/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {item.rank === 1 && (
                          <span className="w-6 h-6 rounded-full gold-gradient text-thezar-navy font-extrabold flex items-center justify-center text-xs shadow-gold-glow">
                            1
                          </span>
                        )}
                        {item.rank === 2 && (
                          <span className="w-6 h-6 rounded-full bg-gray-300 text-thezar-navy font-bold flex items-center justify-center text-xs">
                            2
                          </span>
                        )}
                        {item.rank === 3 && (
                          <span className="w-6 h-6 rounded-full bg-amber-700 text-white font-bold flex items-center justify-center text-xs">
                            3
                          </span>
                        )}
                        {item.rank > 3 && (
                          <span className="w-6 h-6 text-gray-400 font-bold flex items-center justify-center text-xs">
                            {item.rank}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <span className="font-bold block text-thezar-navy">{item.fullName}</span>
                        <span className="text-xs font-mono text-gray-400">{item.contestantCode}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{item.district}</td>
                    <td className="px-6 py-4 text-gray-600">{item.category}</td>
                    <td className="px-6 py-4 text-right">
                      <span className="font-mono font-bold text-base text-thezar-navy">
                        {item.aggregateScore.toFixed(1)}
                      </span>
                      <span className="text-xs text-gray-400"> / 100</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold text-thezar-success bg-emerald-50 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Qualified
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}

