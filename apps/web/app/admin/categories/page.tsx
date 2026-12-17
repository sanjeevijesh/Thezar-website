'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminShell } from '@/components/AdminShell';
import type { EventCategory, PlatformCategory, ThezarEvent } from '@/lib/types';

export default function AdminCategoriesPage() {
  const router = useRouter();
  const [role, setRole] = useState<'SUPER_ADMIN' | 'DISTRICT_ADMIN'>('DISTRICT_ADMIN');
  const [platformCategories, setPlatformCategories] = useState<PlatformCategory[]>([]);
  const [eventCategories, setEventCategories] = useState<EventCategory[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState<string>('');
  const [newPlatformName, setNewPlatformName] = useState('');
  const [newPlatformTamil, setNewPlatformTamil] = useState('');
  const [newPlatformDesc, setNewPlatformDesc] = useState('');
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    const [sessionRes, catRes, evtRes] = await Promise.all([
      fetch('/api/auth/session'),
      fetch('/api/categories?includeInactive=true'),
      fetch('/api/events?scope=admin'),
    ]);
    const sessionJson = await sessionRes.json();
    if (!sessionJson?.authenticated || !sessionJson.user) {
      router.push('/admin/login');
      return;
    }
    if (sessionJson.user.role === 'SUPER_ADMIN') {
      setRole('SUPER_ADMIN');
    }

    const catJson = await catRes.json();
    if (catJson?.platformCategories) setPlatformCategories(catJson.platformCategories);
    if (catJson?.eventCategories) setEventCategories(catJson.eventCategories);

    const evtJson = await evtRes.json();
    if (evtJson?.events) {
      setEvents(evtJson.events);
      if (!selectedEventId && evtJson.events.length > 0) {
        setSelectedEventId(evtJson.events[0].id);
      }
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const createPlatformCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlatformName.trim()) return;
    setMessage('');
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'PLATFORM',
        name: newPlatformName.trim(),
        tamilName: newPlatformTamil.trim() || null,
        description: newPlatformDesc.trim() || null,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setNewPlatformName('');
      setNewPlatformTamil('');
      setNewPlatformDesc('');
      setMessage('Platform event category saved.');
      load();
    } else {
      setMessage(data.error || 'Failed to save platform category');
    }
  };

  const togglePlatformCategory = async (cat: PlatformCategory) => {
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        kind: 'PLATFORM',
        id: cat.id,
        slug: cat.slug,
        name: cat.name,
        tamilName: cat.tamilName,
        description: cat.description,
        isActive: !cat.isActive,
        displayOrder: cat.displayOrder,
      }),
    });
    load();
  };

  const createEventCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEventId || !newCatName.trim()) return;
    setMessage('');
    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: selectedEventId,
        name: newCatName.trim(),
        description: newCatDesc.trim(),
        isPublished: true,
        registrationOpen: true,
      }),
    });
    const data = await res.json();
    if (data.success) {
      setNewCatName('');
      setNewCatDesc('');
      setMessage('Event competition category added.');
      load();
    } else {
      setMessage(data.error || 'Failed to save event category');
    }
  };

  const toggleEventCategory = async (
    cat: EventCategory,
    field: 'isPublished' | 'registrationOpen',
    value: boolean
  ) => {
    await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: cat.id,
        eventId: cat.eventId,
        slug: cat.slug,
        name: cat.name,
        description: cat.description,
        isPublished: field === 'isPublished' ? value : cat.isPublished,
        registrationOpen: field === 'registrationOpen' ? value : cat.registrationOpen,
      }),
    });
    load();
  };

  const filteredEventCategories = selectedEventId
    ? eventCategories.filter((c) => c.eventId === selectedEventId)
    : eventCategories;

  return (
    <AdminShell>
      <div className="space-y-8">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight">
            Platform &amp; Event Category Management
          </h1>
          <p className="text-sm text-[#64748B] mt-1">
            Manage global THEZAR event categories and individual event competition or track sub-categories.
          </p>
        </div>

        {message && (
          <div className="rounded-[8px] border border-[#E9B44C]/50 bg-[#FFFAF0] px-4 py-3 text-sm text-[#805A12]">
            {message}
          </div>
        )}

        {role === 'SUPER_ADMIN' && (
          <section className="space-y-4">
            <h2 className="font-heading text-xl font-bold text-[#171717]">
              Platform Event Categories (Super Admin)
            </h2>
            <form
              onSubmit={createPlatformCategory}
              className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Category Name *
                </label>
                <input
                  value={newPlatformName}
                  onChange={(e) => setNewPlatformName(e.target.value)}
                  placeholder="e.g. Startup Summit"
                  required
                  className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Tamil Name
                </label>
                <input
                  value={newPlatformTamil}
                  onChange={(e) => setNewPlatformTamil(e.target.value)}
                  placeholder="Optional Tamil label"
                  className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Short Description
                </label>
                <input
                  value={newPlatformDesc}
                  onChange={(e) => setNewPlatformDesc(e.target.value)}
                  placeholder="Shown on public /categories"
                  className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-[8px] bg-[#292929] hover:bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                + Add Platform Category
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {platformCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-heading text-lg font-bold text-[#171717]">{cat.name}</h3>
                      <span className="text-[11px] font-mono text-[#64748B]">{cat.slug}</span>
                    </div>
                    {cat.tamilName && (
                      <p className="text-xs font-tamil text-[#805A12] mt-0.5">{cat.tamilName}</p>
                    )}
                    {cat.description && (
                      <p className="text-xs text-[#64748B] mt-2">{cat.description}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => togglePlatformCategory(cat)}
                    className={`self-start px-3 py-1.5 rounded-[6px] text-xs font-semibold border cursor-pointer transition-colors ${
                      cat.isActive
                        ? 'bg-[#DCFCE7] border-[#15803D]/25 text-[#15803D]'
                        : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#64748B]'
                    }`}
                  >
                    {cat.isActive ? 'Active on Public Site' : 'Hidden'}
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading text-xl font-bold text-[#171717]">
              Event Competition / Track Categories
            </h2>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none bg-white px-3.5 py-2 text-sm text-[#171717]"
            >
              {events.map((evt) => (
                <option key={evt.id} value={evt.id}>
                  {evt.name} ({evt.code})
                </option>
              ))}
            </select>
          </div>

          {selectedEventId && (
            <form
              onSubmit={createEventCategory}
              className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Competition / Track Name *
                </label>
                <input
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="e.g. Junior Chef Track"
                  required
                  className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#171717] mb-1">
                  Description / Eligibility
                </label>
                <input
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Brief guidelines"
                  className="w-full rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="rounded-[8px] bg-[#292929] hover:bg-[#171717] px-4 py-2.5 text-xs font-semibold text-white cursor-pointer transition-colors"
              >
                + Add Event Category
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredEventCategories.length === 0 ? (
              <div className="md:col-span-2 rounded-[12px] bg-white p-6 border border-[#E2E8F0] text-sm text-[#64748B]">
                No competition categories configured for the selected event yet.
              </div>
            ) : (
              filteredEventCategories.map((cat) => (
                <div
                  key={cat.id}
                  className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4"
                >
                  <div>
                    <h3 className="font-heading text-xl font-bold text-[#171717]">{cat.name}</h3>
                    <p className="text-sm text-[#64748B] mt-1">{cat.description}</p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => toggleEventCategory(cat, 'isPublished', !cat.isPublished)}
                      className={`px-4 py-2 rounded-[8px] text-xs font-semibold border cursor-pointer transition-colors ${
                        cat.isPublished
                          ? 'bg-[#DCFCE7] border-[#15803D]/25 text-[#15803D]'
                          : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {cat.isPublished ? 'Published' : 'Unpublished'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        toggleEventCategory(cat, 'registrationOpen', !cat.registrationOpen)
                      }
                      className={`px-4 py-2 rounded-[8px] text-xs font-semibold border cursor-pointer transition-colors ${
                        cat.registrationOpen
                          ? 'bg-[#292929] border-[#292929] text-white'
                          : 'bg-[#F1F5F9] border-[#E2E8F0] text-[#64748B]'
                      }`}
                    >
                      {cat.registrationOpen ? 'Registration Open' : 'Registration Closed'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
