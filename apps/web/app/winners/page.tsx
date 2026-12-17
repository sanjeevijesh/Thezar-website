import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Trophy, Award, ShieldCheck } from 'lucide-react';

export default function WinnersPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 py-16 px-3.5 sm:px-6 lg:px-10 xl:px-14 w-full space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-thezar-gold bg-thezar-charcoal px-3 py-1 rounded-full border border-thezar-gold/30">
            Hall of Fame
          </span>
          <h1 className="text-4xl font-extrabold text-thezar-navy">District Winners & State Finalists</h1>
          <p className="text-sm text-gray-600">
            Celebrating the champions who qualified through competitive district rounds towards the Chennai Grand Finale.
          </p>
        </div>

        {/* Feature Winner Card */}
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-r from-thezar-navy via-thezar-charcoal to-thezar-navy text-white shadow-2xl border border-thezar-gold/40 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
            <div className="space-y-4 max-w-xl text-center md:text-left">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full gold-gradient text-thezar-navy text-xs font-bold uppercase shadow-gold-glow">
                <Trophy className="w-3.5 h-3.5" /> Tirunelveli Audition Winner
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold">Senthil Kumar</h2>
              <p className="text-gray-300 text-sm leading-relaxed">
                Honored for his extraordinary traditional Tirunelveli Sodhi and succulent dry roast preparations,
                achieving an outstanding score of 94.5/100 from the culinary master jury.
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-mono text-thezar-gold pt-2">
                <span>Code: THZ-2026-TVL-00001</span>
                <span>•</span>
                <span>District: Tirunelveli</span>
                <span>•</span>
                <span>Round: Audition Top Scorer</span>
              </div>
            </div>

            <div className="p-6 bg-thezar-navy/80 rounded-2xl border border-thezar-gold/30 text-center space-y-3 min-w-[240px]">
              <div className="w-16 h-16 rounded-full gold-gradient flex items-center justify-center mx-auto text-thezar-navy shadow-gold-glow">
                <Trophy className="w-8 h-8" />
              </div>
              <div>
                <span className="text-2xl font-black text-white">94.5</span>
                <span className="text-xs text-gray-400 block">Jury Score</span>
              </div>
              <span className="inline-block text-[11px] font-semibold text-thezar-success bg-emerald-950/60 border border-emerald-500/40 px-3 py-1 rounded-full">
                Advanced to District Semi-Final
              </span>
            </div>
          </div>
        </div>

        {/* Certificate Verification Notice */}
        <div className="p-6 bg-white rounded-2xl border border-gray-100 shadow-card-elevated flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-thezar-gold flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-thezar-navy text-sm">Verifiable Digital Certificates</h3>
              <p className="text-xs text-gray-500">
                All participant, qualifier, and winner certificates feature tamper-proof cryptographic QR verification codes.
              </p>
            </div>
          </div>
          <Link
            href="/leaderboard"
            className="px-5 py-2.5 rounded-lg text-xs font-bold text-thezar-navy bg-thezar-cream hover:bg-gray-200 transition-colors"
          >
            Inspect Full Leaderboard
          </Link>
        </div>
      </main>

      <Footer />
    </>
  );
}

