'use client';

import React, { useState, useEffect } from 'react';
import { FastForward, Crown, Flame, ShieldCheck } from 'lucide-react';

const HYPE_MESSAGES = [
  'TAMIL NADU CULINARY LEAGUE 2026',
  '38 DISTRICT ARENAS • 1 STATE GRAND CHAMPION',
  'PILOT ARENA: TIRUNELVELI • LIVE KITCHEN BATTLES',
  'GRAND PRIZE: ₹1 CRORE VILLA & 24K GOLDEN LADLE (தங்கக் கரண்டி)',
  'WELCOME TO THE CULINARY STAGE OF EXCELLENCE',
];

export function EventIntroLoader() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);
  const [progress, setProgress] = useState(10);
  const [hypeIndex, setHypeIndex] = useState(0);

  useEffect(() => {
    // Check if user already viewed the intro in this browser session
    const hasViewed = sessionStorage.getItem('thezar_intro_viewed');
    if (hasViewed) {
      return;
    }

    setVisible(true);

    // Progress counter animation from 10% to 100%
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        // Smooth random increments
        return Math.min(100, prev + Math.floor(Math.random() * 12) + 8);
      });
    }, 180);

    // Message rotation for hype
    const messageInterval = setInterval(() => {
      setHypeIndex((prev) => (prev + 1) % HYPE_MESSAGES.length);
    }, 700);

    // Auto-dismiss after 2.8 seconds
    const dismissTimer = setTimeout(() => {
      dismissLoader();
    }, 2800);

    return () => {
      clearInterval(progressInterval);
      clearInterval(messageInterval);
      clearTimeout(dismissTimer);
    };
  }, []);

  const dismissLoader = () => {
    setFading(true);
    sessionStorage.setItem('thezar_intro_viewed', 'true');
    setTimeout(() => {
      setVisible(false);
    }, 600);
  };

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#292929] text-white px-4 transition-opacity duration-600 select-none ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{ backdropFilter: 'blur(20px)' }}
    >
      {/* Background Ambient Radial Glows */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-amber-500/20 via-red-900/15 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-80 h-80 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* TOP SKIP BUTTON */}
      <div className="absolute top-6 right-6 z-20">
        <button
          onClick={dismissLoader}
          className="group flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 border border-amber-400/40 text-amber-200 hover:text-white text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-95 cursor-pointer"
        >
          <span>SKIP INTRO</span>
          <FastForward className="w-3.5 h-3.5 text-amber-400 group-hover:translate-x-0.5 transition-transform" />
        </button>
      </div>

      {/* CENTER CONTENT */}
      <div className="relative z-10 flex flex-col items-center text-center max-w-lg space-y-7">
        
        {/* Glowing 3D Medallion Logo (Rotating Golden Ring) */}
        <div className="relative group">
          {/* Pulsing Back Halo */}
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-amber-500/40 via-yellow-400/30 to-red-600/30 blur-xl animate-pulse" />
          
          {/* Animated Spinner Ring */}
          <div className="absolute -inset-2 rounded-full border-2 border-transparent border-t-amber-400 border-r-amber-500 animate-spin duration-1000" />
          
          {/* Center Logo Medallion */}
          <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full p-1 bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 shadow-2xl flex items-center justify-center overflow-hidden">
            <img
              src="/logo.png"
              alt="THEZAR EVENTS 2026"
              className="w-full h-full object-cover rounded-full"
              width={128}
              height={128}
              style={{ width: '100%', height: '100%', display: 'block' }}
            />
          </div>
        </div>

        {/* Title & Brand */}
        <div className="space-y-1.5">
          <span className="text-[10px] sm:text-xs font-heading font-black uppercase tracking-[0.3em] text-amber-400 block">
            OFFICIAL STATE CULINARY LEAGUE
          </span>
          <h1 className="text-2xl sm:text-4xl font-heading font-black tracking-wider text-white uppercase leading-tight">
            THEZAR EVENTS <span className="text-[#292929]">2026</span>
          </h1>
          <span className="text-xs sm:text-sm text-gray-300 font-heading block">
            தமிழ்நாடு சமையல் பெருவிழா
          </span>
        </div>

        {/* Dynamic Event Hype Carousel Text */}
        <div className="min-h-[44px] flex items-center justify-center px-4 py-2 rounded-xl bg-white/5 border border-amber-400/30 backdrop-blur-md">
          <p className="text-xs sm:text-sm font-bold text-amber-200 font-sans tracking-wide transition-all duration-300 animate-fade-in flex items-center gap-2">
            <Crown className="w-3.5 h-3.5 text-amber-400 animate-pulse flex-shrink-0" />
            <span>{HYPE_MESSAGES[hypeIndex]}</span>
          </p>
        </div>

        {/* Luxury Gold Progress Bar & Percentage */}
        <div className="w-64 sm:w-80 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
            <span className="text-amber-400 font-bold tracking-widest flex items-center gap-1.5">
              <Flame className="w-3 h-3 text-red-500 animate-bounce" />
              LOADING ARENA...
            </span>
            <span className="text-amber-200 font-black">{progress}%</span>
          </div>

          <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden p-0.5 border border-amber-400/30">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300 transition-all duration-200 ease-out shadow-gold-glow"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

      </div>

      {/* FOOTER NOTE */}
      <div className="absolute bottom-6 inset-x-0 text-center text-[10px] text-gray-500 tracking-widest uppercase font-mono">
        Kaira Technologies • Official State Talent League
      </div>
    </div>
  );
}

