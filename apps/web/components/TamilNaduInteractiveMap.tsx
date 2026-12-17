'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  MapPin,
  Award,
  Building2,
  ChevronRight,
  Plus,
  Minus,
  RotateCcw,
  Navigation,
  Trophy,
  ShieldCheck,
  Flame,
} from 'lucide-react';
import { TAMIL_NADU_MAP_DISTRICTS, DistrictMapData } from './tamilNaduMapData';

export function TamilNaduInteractiveMap() {
  const [selectedCode, setSelectedCode] = useState<string>('TVL');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');
  const [hoveredCode, setHoveredCode] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);

  const selectedDistrict =
    TAMIL_NADU_MAP_DISTRICTS.find((d) => d.code === selectedCode) || TAMIL_NADU_MAP_DISTRICTS[0];

  const filteredDistricts =
    selectedZone === 'ALL'
      ? TAMIL_NADU_MAP_DISTRICTS
      : TAMIL_NADU_MAP_DISTRICTS.filter((d) => d.zone === selectedZone);

  const handleZoomIn = () => setZoomLevel((prev) => Math.min(1.45, prev + 0.15));
  const handleZoomOut = () => setZoomLevel((prev) => Math.max(0.85, prev - 0.15));
  const handleReset = () => setZoomLevel(1);

  return (
    <div className="w-full space-y-8">
      {/* =================================================================== */}
      {/* ZONE FILTER CHIPS */}
      {/* =================================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl bg-[#FCFAF6] border border-amber-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          <Navigation className="w-4 h-4 text-[#292929]" />
          <span className="text-xs font-heading font-black uppercase tracking-wider text-gray-800">
            Tamil Nadu Regional Zones:
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'ALL', label: 'All 38 Districts (முழு தமிழ்நாடு)' },
            { id: 'South', label: 'South Zone (தென் மண்டலம் • 10)' },
            { id: 'North', label: 'North Zone (வட மண்டலம் • 9)' },
            { id: 'West', label: 'West Zone (மேற்கு மண்டலம் • 8)' },
            { id: 'Central', label: 'Central Zone (மத்திய மண்டலம் • 11)' },
          ].map((z) => (
            <button
              key={z.id}
              onClick={() => setSelectedZone(z.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                selectedZone === z.id
                  ? 'bg-[#292929] text-white shadow-sm font-black'
                  : 'bg-white text-gray-700 border border-gray-200 hover:border-amber-400 hover:bg-amber-50/50'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>
      </div>

      {/* =================================================================== */}
      {/* MAP CANVAS + DISTRICT DETAILS GRID */}
      {/* =================================================================== */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: THE INTERACTIVE TAMIL NADU MAP (7 COLS) */}
        <div className="lg:col-span-7 bg-[#EEF2F6] rounded-3xl p-4 sm:p-6 border border-gray-200 shadow-xl relative overflow-hidden select-none">
          
          {/* Blueprint Grid Canvas Texture */}
          <div
            className="absolute inset-0 pointer-events-none opacity-40"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(0, 0, 0, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.05) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />

          {/* Top-Left Floating Badge: Active District */}
          <div className="absolute top-4 left-4 z-20 flex items-center gap-2 px-3.5 py-1.5 rounded-[8px] bg-white/95 border border-gray-200 shadow-md text-xs font-semibold text-gray-800">
            <MapPin className="w-3.5 h-3.5 text-[#805A12]" />
            <strong className="font-heading font-black text-gray-950">{selectedDistrict.name}</strong>
            <span className="text-gray-400">•</span>
            <span className="text-gray-500 font-sans">{selectedDistrict.zone} TN</span>
          </div>

          {/* Top-Right Floating Legend */}
          <div className="absolute top-4 right-4 z-20 hidden sm:flex items-center gap-3 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-md border border-gray-200 shadow-md text-[11px] font-bold text-gray-700">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#2A080C]" />
              <span>Stages</span>
            </span>
            <span className="text-gray-300">|</span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#292929]" />
              <span className="text-[#292929]">Selected</span>
            </span>
          </div>

          {/* Bottom-Left Zoom Controls */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1 bg-white/95 backdrop-blur-md border border-gray-200 rounded-xl p-1 shadow-md">
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors cursor-pointer"
              title="Zoom In"
              aria-label="Zoom In"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-700 transition-colors cursor-pointer"
              title="Zoom Out"
              aria-label="Zoom Out"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleReset}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 hover:text-gray-800 transition-colors cursor-pointer"
              title="Reset Zoom"
              aria-label="Reset Zoom"
            >
              <RotateCcw className="w-3 h-3" />
            </button>
          </div>

          {/* Main SVG Vector Stage of Tamil Nadu */}
          <div
            className="w-full flex items-center justify-center transition-transform duration-300 ease-out origin-center"
            style={{ transform: `scale(${zoomLevel})` }}
          >
            <svg
              viewBox="0 0 580 720"
              className="w-full h-auto max-h-[640px] drop-shadow-xl"
              style={{ minHeight: '480px' }}
            >
              <defs>
                {/* Elevation Drop Shadow for Tamil Nadu State Canvas */}
                <filter id="tn-shadow" x="-8%" y="-8%" width="120%" height="120%">
                  <feDropShadow dx="0" dy="10" stdDeviation="14" floodColor="#0F172A" floodOpacity="0.22" />
                </filter>

                {/* Glow Filter for Active Selected Pin */}
                <filter id="pin-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feDropShadow dx="0" dy="2" stdDeviation="5" floodColor="#292929" floodOpacity="0.65" />
                </filter>
              </defs>

              {/* Geographic Districts of Tamil Nadu */}
              <g filter="url(#tn-shadow)">
                {TAMIL_NADU_MAP_DISTRICTS.map((dist) => {
                  const isSelected = dist.code === selectedCode;
                  const isHovered = dist.code === hoveredCode;
                  const isFiltered =
                    selectedZone === 'ALL' || dist.zone === selectedZone;

                  return (
                    <path
                      key={dist.code}
                      d={dist.path}
                      fill={
                        isSelected
                          ? '#7F1D1D'
                          : isHovered
                          ? '#6B7280'
                          : isFiltered
                          ? '#9CA3AF'
                          : '#D1D5DB'
                      }
                      stroke="#FFFFFF"
                      strokeWidth={isSelected ? '2' : '1.2'}
                      strokeLinejoin="round"
                      strokeLinecap="round"
                      className="transition-colors duration-200 cursor-pointer"
                      onClick={() => setSelectedCode(dist.code)}
                      onMouseEnter={() => setHoveredCode(dist.code)}
                      onMouseLeave={() => setHoveredCode(null)}
                    >
                      <title>{dist.name} ({dist.tamilName}) - {dist.zone} Zone</title>
                    </path>
                  );
                })}
              </g>

              {/* District Pin Markers Placed on True Geographic Centroids */}
              <g className="pins-layer">
                {filteredDistricts.map((dist) => {
                  const isSelected = dist.code === selectedCode;
                  const isHovered = dist.code === hoveredCode;

                  if (isSelected) {
                    // Active Selected Pin (with Aura Pulse and Red District Pill Badge)
                    return (
                      <g
                        key={`pin-${dist.code}`}
                        transform={`translate(${dist.x}, ${dist.y})`}
                        className="cursor-pointer"
                        style={{ zIndex: 50 }}
                        onClick={() => setSelectedCode(dist.code)}
                      >
                        {/* Static Highlight Ring */}
                        <circle
                          r="16"
                          fill="none"
                          stroke="#DC2626"
                          strokeWidth="1.5"
                          opacity="0.45"
                        />
                        <circle
                          r="12"
                          fill="#EF4444"
                          opacity="0.25"
                        />

                        {/* Red Pill Tooltip with District Name */}
                        <g transform="translate(-54, -36)">
                          <rect
                            x="0"
                            y="0"
                            width="108"
                            height="24"
                            rx="12"
                            fill="#5B0E14"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                            filter="url(#pin-glow)"
                          />
                          <text
                            x="54"
                            y="16"
                            fill="#FFFFFF"
                            fontSize="11"
                            fontWeight="800"
                            textAnchor="middle"
                            fontFamily="system-ui, -apple-system, sans-serif"
                            letterSpacing="0.3px"
                          >
                            {dist.name}
                          </text>
                          {/* Triangle pointer downward */}
                          <polygon
                            points="50,24 58,24 54,29"
                            fill="#5B0E14"
                          />
                        </g>

                        {/* Active Pin Shape */}
                        <g filter="url(#pin-glow)" transform="translate(-9, -15)">
                          {/* Teardrop Pin Path */}
                          <path
                            d="M 9,0 C 4.029,0 0,4.029 0,9 C 0,14.5 9,24 9,24 C 9,24 18,14.5 18,9 C 18,4.029 13.971,0 9,0 Z"
                            fill="#292929"
                            stroke="#FFFFFF"
                            strokeWidth="1.5"
                          />
                          {/* Inner white eye */}
                          <circle cx="9" cy="9" r="3.5" fill="#FFFFFF" />
                        </g>
                      </g>
                    );
                  }

                  // Standard Inactive District Pin (Dark Maroon with White Dot)
                  return (
                    <g
                      key={`pin-${dist.code}`}
                      transform={`translate(${dist.x}, ${dist.y})`}
                      className="cursor-pointer group transition-transform hover:scale-125"
                      onClick={() => setSelectedCode(dist.code)}
                      onMouseEnter={() => setHoveredCode(dist.code)}
                      onMouseLeave={() => setHoveredCode(null)}
                    >
                      <g transform="translate(-7, -12)">
                        {/* Teardrop Pin Marker */}
                        <path
                          d="M 7,0 C 3.134,0 0,3.134 0,7 C 0,11.5 7,19 7,19 C 7,19 14,11.5 14,7 C 14,3.134 10.866,0 7,0 Z"
                          fill={isHovered ? '#7F1D1D' : '#2A080C'}
                          stroke="#FFFFFF"
                          strokeWidth="1.2"
                        />
                        {/* Center Contrast White Dot */}
                        <circle cx="7" cy="7" r="2.4" fill="#FFFFFF" />
                      </g>
                    </g>
                  );
                })}
              </g>
            </svg>
          </div>

          {/* Interactive Help Hint */}
          <div className="mt-3 text-center">
            <span className="text-[11px] text-gray-500 font-sans">
              Click any pin or district shape on the map to view arena fixtures, traditional signature recipes, and stage schedules.
            </span>
          </div>

        </div>

        {/* RIGHT COLUMN: COINCIDING DISTRICT DOSSIER CARD (5 COLS) */}
        <div className="lg:col-span-5 space-y-4">
          
          <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-b from-[#220409] via-[#1A0307] to-[#120205] text-white border border-amber-500/30 shadow-2xl space-y-6 relative overflow-hidden">
            
            {/* Top Amber Ambient Glow */}
            <div className="absolute top-0 right-0 w-44 h-44 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Header: District Code & Zone */}
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-lg bg-amber-400 text-[#1A0307] font-black text-xs font-mono shadow-xs">
                  {selectedDistrict.code}
                </span>
                <span className="text-[11px] uppercase tracking-wider font-bold text-amber-200/80">
                  {selectedDistrict.zone} Zone District
                </span>
              </div>

              {selectedDistrict.isPilot ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  <Flame className="w-3 h-3 text-amber-400" />
                  1st State Pilot Arena
                </span>
              ) : selectedDistrict.isFinale ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-black tracking-wider uppercase px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40">
                  <Trophy className="w-3 h-3 text-amber-400" />
                  Grand Finale Arena
                </span>
              ) : (
                <span className="text-[10px] font-bold tracking-wider uppercase px-2.5 py-1 rounded-full bg-white/10 text-gray-300 border border-white/15">
                  Official Stage
                </span>
              )}
            </div>

            {/* District Titles */}
            <div className="space-y-1">
              <div className="text-[11px] font-mono tracking-widest text-amber-400/90 uppercase font-semibold">
                District Arena Profile
              </div>
              <h3 className="text-3xl font-black font-heading text-white">
                {selectedDistrict.name}
              </h3>
              <p className="text-sm font-medium text-amber-300/90 font-heading">
                {selectedDistrict.tamilName} மாவட்ட சமையல் களம்
              </p>
            </div>

            {/* Dossier Meta Details */}
            <div className="space-y-3.5 text-xs text-gray-300 bg-white/5 p-4 rounded-2xl border border-white/5">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-gray-400 block text-[11px]">Assigned Culinary Arena Venue:</span>
                  <span className="font-semibold text-gray-100">{selectedDistrict.venue}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Award className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-gray-400 block text-[11px]">Regional Signature Heritage:</span>
                  <span className="font-semibold text-amber-200">{selectedDistrict.specialty}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="text-gray-400 block text-[11px]">Headquarters &amp; Secretariat:</span>
                  <span className="font-semibold text-gray-200">{selectedDistrict.headquarters}, Tamil Nadu</span>
                </div>
              </div>
            </div>

            {/* CTAs */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center gap-3">
              <Link
                href={`/contestant/register?district=${selectedDistrict.code}`}
                className="w-full sm:flex-1 py-3 px-4 rounded-xl gold-gradient text-[#200206] font-black text-xs uppercase tracking-wider shadow-gold-glow hover:brightness-110 transition-all text-center"
              >
                Register in {selectedDistrict.name} →
              </Link>

              <Link
                href={`/districts/${selectedDistrict.slug}`}
                className="w-full sm:w-auto py-3 px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-bold text-gray-200 hover:text-white transition-all text-center flex items-center justify-center gap-1"
              >
                <span>Arena Fixtures</span>
                <ChevronRight className="w-3.5 h-3.5 text-amber-400" />
              </Link>
            </div>

          </div>

          {/* Quick Zone Distribution Counter */}
          <div className="p-5 rounded-2xl bg-[#FCFAF6] border border-amber-200/80 shadow-xs flex items-center justify-between text-xs text-gray-700">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#059669]" />
              <span className="font-bold">100% Certified Workstations</span>
            </div>
            <span className="text-gray-500 font-mono">38/38 Active District Desks</span>
          </div>

        </div>

      </div>
    </div>
  );
}
