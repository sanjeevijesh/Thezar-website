'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Radio } from 'lucide-react';

interface CountdownTimerProps {
  targetDate?: string | null;
  eventDate?: string | null;
  eventStartTime?: string | null;
  eventName?: string;
  status?: string;
}

export function CountdownTimer({
  targetDate,
  eventDate,
  eventStartTime,
  eventName = 'Event',
  status,
}: CountdownTimerProps) {
  const effectiveDate = targetDate ?? eventDate;
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    phase: 'UPCOMING' | 'STARTED' | 'TBA';
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, phase: effectiveDate ? 'UPCOMING' : 'TBA' });

  useEffect(() => {
    if (!effectiveDate) {
      setTimeLeft((prev) => ({ ...prev, phase: 'TBA' }));
      return;
    }

    const timePart = eventStartTime && /^\d{2}:\d{2}/.test(eventStartTime) ? eventStartTime : '09:00:00';
    const targetIso = `${effectiveDate}T${timePart}+05:30`;
    const targetMs = new Date(targetIso).getTime();

    if (Number.isNaN(targetMs)) {
      setTimeLeft((prev) => ({ ...prev, phase: 'TBA' }));
      return;
    }

    const tick = () => {
      const diff = targetMs - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, phase: 'STARTED' });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        phase: 'UPCOMING',
      });
    };

    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [effectiveDate, eventStartTime]);

  if (status === 'COMPLETED') {
    return (
      <div className="inline-flex items-center gap-2.5 px-5 py-3 rounded-[8px] bg-[#FAFAFA] border border-[#E2E8F0] text-[#171717] font-medium text-sm">
        <CheckCircle2 className="w-4 h-4 text-[#805A12]" />
        <span>{eventName} has concluded. Thank you for celebrating with THEZAR.</span>
      </div>
    );
  }

  if (timeLeft.phase === 'TBA') {
    return (
      <div className="max-w-xl mx-auto p-6 rounded-[12px] bg-white border border-[#E2E8F0] shadow-[0_4px_16px_rgba(0,0,0,0.06)] text-center space-y-2">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#805A12]">
          <Calendar className="w-4 h-4 text-[#E9B44C]" />
          <span>Official Date Announcement</span>
        </div>
        <p className="font-heading text-xl sm:text-2xl font-bold text-[#171717]">
          {eventName} • Official Date To Be Announced
        </p>
        <p className="text-sm text-[#64748B]">
          Once the official date is published (Asia/Kolkata), the live countdown will appear here.
        </p>
      </div>
    );
  }

  if (timeLeft.phase === 'STARTED') {
    return (
      <div className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-[8px] bg-[#292929] text-white border border-[#E9B44C]/50 font-medium text-sm">
        <Radio className="w-4 h-4 text-[#E9B44C]" />
        <span>{eventName} Is Live Now!</span>
      </div>
    );
  }

  const units = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
      {units.map((u) => (
        <div
          key={u.label}
          className="rounded-[12px] bg-white text-[#171717] border border-[#E2E8F0] p-4 text-center shadow-[0_1px_3px_rgba(0,0,0,0.04)]"
        >
          <span className="font-heading text-3xl sm:text-4xl font-bold text-[#171717] block tabular-nums">
            {String(u.value).padStart(2, '0')}
          </span>
          <span className="text-[11px] uppercase tracking-widest text-[#64748B] font-medium">
            {u.label}
          </span>
        </div>
      ))}
    </div>
  );
}
