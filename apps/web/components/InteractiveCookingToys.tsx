'use client';

import React, { useState, useRef } from 'react';

// ============================================================================
// 1. CULINARY AUDIO SYNTHESIZER (ZERO EXTERNAL AUDIO FILES)
// ============================================================================
class CulinaryAudioSynthesizer {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  private initCtx() {
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtxClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtxClass) {
        this.ctx = new AudioCtxClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  // Realistic Steam Vent Hiss
  public playSteam() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;

      const bufferSize = this.ctx.sampleRate * 0.7;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const noiseFilter = this.ctx.createBiquadFilter();
      noiseFilter.type = 'bandpass';
      noiseFilter.frequency.setValueAtTime(3200, now);
      noiseFilter.frequency.exponentialRampToValueAtTime(4500, now + 0.3);
      noiseFilter.Q.value = 2.5;

      const noiseGain = this.ctx.createGain();
      noiseGain.gain.setValueAtTime(0.01, now);
      noiseGain.gain.linearRampToValueAtTime(0.22, now + 0.08);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      noise.connect(noiseFilter);
      noiseFilter.connect(noiseGain);
      noiseGain.connect(this.ctx.destination);
      noise.start(now);

      const osc = this.ctx.createOscillator();
      const oscGain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1450, now);
      osc.frequency.exponentialRampToValueAtTime(1900, now + 0.2);
      osc.frequency.setValueAtTime(1900, now + 0.35);
      osc.frequency.exponentialRampToValueAtTime(1300, now + 0.65);

      oscGain.gain.setValueAtTime(0.005, now);
      oscGain.gain.linearRampToValueAtTime(0.08, now + 0.1);
      oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

      osc.connect(oscGain);
      oscGain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.7);
    } catch {
      // Audio autoplay policy fallback
    }
  }

  // Hot Cast Iron Ghee Sizzle
  public playSizzle() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const bufferSize = this.ctx.sampleRate * 0.6;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.setValueAtTime(2000, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.25, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      noise.start(now);
    } catch {
      // Fallback
    }
  }

  // Earthen Pot Simmer Bloop
  public playSimmer() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      [240, 380, 520].forEach((freq, idx) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = now + idx * 0.09;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, start + 0.08);

        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      });
    } catch {
      // Fallback
    }
  }

  // 24K Championship Golden Chime
  public playTrophyChime() {
    if (!this.enabled) return;
    try {
      this.initCtx();
      if (!this.ctx) return;
      const now = this.ctx.currentTime;
      const chord = [587.33, 739.99, 880.0, 1174.66];
      chord.forEach((freq, i) => {
        if (!this.ctx) return;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const start = now + i * 0.05;

        osc.type = 'triangle';
        osc.frequency.value = freq;

        gain.gain.setValueAtTime(0.01, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.7);

        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    } catch {
      // Fallback
    }
  }
}

const audioSynth = new CulinaryAudioSynthesizer();

// ============================================================================
// 2. REALISTIC CULINARY ARTIFACT METADATA (NO ROBOTIC AI JARGON)
// ============================================================================
export type ArtifactType = 'cooker' | 'tawa' | 'pot' | 'ladle';

interface ArtifactDetails {
  image: string;
  name: string;
  tamilName: string;
  feedback: string;
}

const ARTIFACT_DATA: Record<ArtifactType, ArtifactDetails> = {
  cooker: {
    image: '/cooker-realistic.jpg',
    name: 'Heritage Pressure Cooker',
    tamilName: 'பாரம்பரிய குக்கர் சமையல்',
    feedback: 'Seeraga Samba Dum Biryani locked at optimal steam aroma ♨️',
  },
  tawa: {
    image: '/tawa-realistic.jpg',
    name: 'Seasoned Cast-Iron Tawa',
    tamilName: 'சுடச்சுட நெய் ரோஸ்ட்',
    feedback: 'Crispy golden Chettinad ghee roast sizzling on seasoned iron 🍳',
  },
  pot: {
    image: '/claypot-realistic.jpg',
    name: 'Artisan Terracotta Pot',
    tamilName: 'பாரம்பரிய மண்பானை',
    feedback: 'Ancestral woodfire village slow-cooking aroma 🏺',
  },
  ladle: {
    image: '/golden-ladle-realistic.jpg',
    name: '24K Golden Ladle Trophy',
    tamilName: 'தங்கக் கரண்டி & ₹1 கோடி வில்லா',
    feedback: 'The Championship Trophy of Tamil Nadu & ₹1 Crore Luxury Villa 🏆',
  },
};

// ============================================================================
// 3. EDITORIAL CULINARY MEDALLION (CLEAN, HUMAN DESIGN, NO AI BOXES)
// ============================================================================
export function InteractiveCulinaryArtifact({
  type,
  className = '',
  size = 'md',
}: {
  type: ArtifactType;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [active, setActive] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const toastTimer = useRef<NodeJS.Timeout | null>(null);

  const data = ARTIFACT_DATA[type];

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setActive(true);

    // Audio Trigger
    if (type === 'cooker') audioSynth.playSteam();
    else if (type === 'tawa') audioSynth.playSizzle();
    else if (type === 'pot') audioSynth.playSimmer();
    else if (type === 'ladle') audioSynth.playTrophyChime();

    // Show subtle elegant feedback
    setShowToast(true);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => {
      setShowToast(false);
      setActive(false);
    }, 3200);

    setTimeout(() => setActive(false), 600);
  };

  const sizeClasses = {
    sm: 'w-20 h-20 sm:w-24 sm:h-24',
    md: 'w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32',
    lg: 'w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44',
  }[size];

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Clickable Realistic Culinary Medallion (Pure Photography, Zero AI Badges) */}
      <button
        onClick={handleClick}
        type="button"
        title={`Tap to experience ${data.name}`}
        className={`relative ${sizeClasses} rounded-full p-1 bg-gradient-to-tr from-amber-600/30 via-yellow-400/20 to-transparent border border-amber-400/40 hover:border-amber-400 shadow-2xl transition-all duration-300 cursor-pointer active:scale-95 group focus:outline-none ${
          active ? 'scale-110 ring-2 ring-amber-400/60 shadow-gold-glow' : 'hover:scale-105'
        }`}
        style={{
          animation: !active ? 'culinaryFloat 6s ease-in-out infinite' : undefined,
        }}
      >
        <div className="w-full h-full rounded-full overflow-hidden relative shadow-inner bg-black">
          <img
            src={data.image}
            alt={data.name}
            className={`w-full h-full object-cover transition-transform duration-500 ${
              active ? 'scale-115' : 'group-hover:scale-108'
            }`}
          />
          {/* Subtle Ambient Radial Lighting Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-white/10 pointer-events-none" />
        </div>
      </button>

      {/* Human, Tasteful Name Tag Below (Clean Typography, No Monospace) */}
      <div className="mt-2 text-center pointer-events-none">
        <span className="text-xs font-heading font-bold text-amber-200/90 block tracking-wide">
          {data.name}
        </span>
        <span className="text-[10px] text-gray-400 block font-sans">
          {data.tamilName}
        </span>
      </div>

      {/* Subtle Toast Bubble upon Tap (Clean & Non-Intrusive, Fully Responsive) */}
      {showToast && (
        <div
          onClick={() => setShowToast(false)}
          className="absolute -top-14 sm:-top-12 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-full bg-black/90 border border-amber-400/80 text-amber-100 text-[11px] sm:text-xs font-medium shadow-xl max-w-[270px] sm:max-w-max text-center whitespace-normal sm:whitespace-nowrap z-30 cursor-pointer animate-fade-in"
        >
          <span>{data.feedback}</span>
        </div>
      )}

      <style jsx global>{`
        @keyframes culinaryFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }
      `}</style>
    </div>
  );
}

// Backward-compatibility export aliases
export { InteractiveCulinaryArtifact as CornerToy };
export { InteractiveCulinaryArtifact as InteractiveCookingToys };
