'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Ticket, CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { ThezarEvent, TicketType } from '@/lib/types';

export default function AdminTicketsPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newTicket, setNewTicket] = useState({
    name: '',
    tamilName: '',
    description: '',
    priceRupees: '0',
    totalQuantity: '100',
    maxPerOrder: '5',
    isRefundable: false,
  });

  const loadTickets = (evtId: string) => {
    if (!evtId) return;
    fetch(`/api/tickets/types?eventId=${evtId}&includeInactive=true`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.ticketTypes) setTickets(d.ticketTypes);
      });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramEvt = params.get('eventId');
    fetch('/api/events?scope=admin')
      .then((r) => r.json())
      .then((d) => {
        if (d?.events?.length) {
          setEvents(d.events);
          const id = paramEvt || d.events[0].id;
          setSelectedEventId(id);
          loadTickets(id);
        }
      });
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const pricePaise = Math.round(Number(newTicket.priceRupees || 0) * 100);
    const res = await fetch('/api/tickets/types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventId: selectedEventId,
        name: newTicket.name,
        tamilName: newTicket.tamilName || null,
        description: newTicket.description || null,
        pricePaise,
        totalQuantity: Number(newTicket.totalQuantity || 100),
        maxPerOrder: Number(newTicket.maxPerOrder || 5),
        isRefundable: newTicket.isRefundable,
        isActive: true,
      }),
    });
    const d = await res.json();
    if (!res.ok || !d.success) {
      setError(d.error || 'Failed to save ticket type');
    } else {
      setNotice(`Ticket type "${d.ticketType.name}" saved.`);
      setNewTicket({
        name: '',
        tamilName: '',
        description: '',
        priceRupees: '0',
        totalQuantity: '100',
        maxPerOrder: '5',
        isRefundable: false,
      });
      loadTickets(selectedEventId);
    }
  };

  const toggleActive = async (tt: TicketType) => {
    setError(null);
    const res = await fetch('/api/tickets/types', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...tt,
        isActive: !tt.isActive,
      }),
    });
    if (res.ok) loadTickets(selectedEventId);
    else {
      const d = await res.json();
      setError(d.error || 'Permission denied');
    }
  };

  return (
    <AdminShell>
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              DYNAMIC TICKETING ENGINE
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Ticket Types &amp; Inventory
            </h1>
          </div>
          <select
            value={selectedEventId}
            onChange={(e) => {
              setSelectedEventId(e.target.value);
              loadTickets(e.target.value);
            }}
            className="px-3.5 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-medium text-[#171717]"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.code})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="p-3.5 rounded-[8px] bg-[#FEE2E2] border border-[#DC2626]/30 text-[#DC2626] text-sm flex gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <form onSubmit={handleCreate} className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <h2 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
            <Plus className="w-5 h-5 text-[#805A12]" />
            <span>Add Ticket Type</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <input
              required
              placeholder="Ticket Name (e.g. VIP Pass) *"
              value={newTicket.name}
              onChange={(e) => setNewTicket({ ...newTicket, name: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              type="number"
              min={0}
              required
              placeholder="Price (INR ₹)"
              value={newTicket.priceRupees}
              onChange={(e) => setNewTicket({ ...newTicket, priceRupees: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Total Quantity"
              value={newTicket.totalQuantity}
              onChange={(e) => setNewTicket({ ...newTicket, totalQuantity: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
            <input
              type="number"
              min={1}
              required
              placeholder="Max Per Order"
              value={newTicket.maxPerOrder}
              onChange={(e) => setNewTicket({ ...newTicket, maxPerOrder: e.target.value })}
              className="px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer">
              <input
                type="checkbox"
                checked={newTicket.isRefundable}
                onChange={(e) => setNewTicket({ ...newTicket, isRefundable: e.target.checked })}
                className="accent-[#292929]"
              />
              <span>Refundable Ticket</span>
            </label>
            <button type="submit" className="px-5 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer transition-colors">
              Add Ticket Type
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tickets.map((tt) => {
            const avail = Math.max(0, tt.totalQuantity - tt.reservedQuantity - tt.soldQuantity);
            return (
              <div key={tt.id} className="bg-white rounded-[12px] p-5 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-heading text-lg font-bold text-[#171717] flex items-center gap-2">
                      <Ticket className="w-4 h-4 text-[#805A12]" />
                      {tt.name}
                    </h3>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Sold: {tt.soldQuantity} • Reserved: {tt.reservedQuantity} • Available: {avail} / {tt.totalQuantity}
                    </p>
                  </div>
                  <span className="font-heading text-xl font-bold text-[#171717]">
                    {tt.pricePaise === 0 ? 'FREE' : `₹${(tt.pricePaise / 100).toFixed(2)}`}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => toggleActive(tt)}
                  className={`px-3 py-1.5 rounded-[6px] text-xs font-semibold border cursor-pointer transition-colors ${
                    tt.isActive
                      ? 'bg-[#DCFCE7] text-[#15803D] border-[#15803D]/25'
                      : 'bg-[#F1F5F9] text-[#64748B] border-[#E2E8F0]'
                  }`}
                >
                  {tt.isActive ? 'Active (On Sale)' : 'Paused'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
