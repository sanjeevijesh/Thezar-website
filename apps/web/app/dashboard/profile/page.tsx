'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ParticipantShell } from '@/components/ParticipantShell';

export default function ParticipantProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch('/api/auth/session')
      .then((r) => r.json())
      .then((d) => {
        if (!d?.authenticated) {
          router.push('/login?next=/dashboard/profile');
          return;
        }
        setUser(d.user);
      });
  }, [router]);

  return (
    <ParticipantShell userName={user?.fullName}>
      <div className="space-y-6">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">My Profile</h1>
        <div className="bg-white rounded-[12px] p-6 sm:p-8 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] max-w-xl space-y-4 text-sm">
          <div>
            <span className="block text-xs text-[#64748B]">Full Name</span>
            <span className="font-semibold text-base text-[#171717]">{user?.fullName || '-'}</span>
          </div>
          <div>
            <span className="block text-xs text-[#64748B]">Verified Mobile Number</span>
            <span className="font-semibold text-[#171717]">+91 {user?.phone || '-'}</span>
          </div>
          <div>
            <span className="block text-xs text-[#64748B]">Email Address</span>
            <span className="text-[#171717]">{user?.email || 'Not provided'}</span>
          </div>
          <div>
            <span className="block text-xs text-[#64748B]">Account Role</span>
            <span className="inline-flex mt-1 px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] uppercase text-xs font-semibold">
              {user?.role || 'PARTICIPANT'}
            </span>
          </div>
        </div>
      </div>
    </ParticipantShell>
  );
}
