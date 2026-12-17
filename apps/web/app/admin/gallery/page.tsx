'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Eye, EyeOff, Star, CheckCircle2, Search, Plus } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import { MediaPickerField } from '@/components/admin/MediaPickerModal';
import type { GalleryAlbum, GalleryImage, ThezarEvent } from '@/lib/types';

export default function AdminGalleryPage() {
  const router = useRouter();
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [albums, setAlbums] = useState<GalleryAlbum[]>([]);
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [notice, setNotice] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: '',
    caption: '',
    imageUrl: '',
    category: 'Event Highlights',
    eventId: '',
    albumId: '',
    isPromotional: false,
    isFeatured: false,
    isPublished: true,
  });

  const load = () => {
    Promise.all([
      fetch('/api/gallery?scope=admin').then((r) => {
        if (r.status === 401 || r.status === 403) {
          router.push('/admin/login');
          return null;
        }
        return r.json();
      }),
      fetch('/api/events').then((r) => r.json()),
    ]).then(([gData, eData]) => {
      if (gData?.gallery) setGallery(gData.gallery);
      if (gData?.albums) setAlbums(gData.albums);
      if (eData?.events) setEvents(eData.events);
    });
  };

  useEffect(() => {
    load();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title || !form.imageUrl) return;
    setNotice(null);
    const res = await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (res.ok) {
      setNotice(`Added "${form.title}" to Gallery and revalidated public pages.`);
      setForm({ ...form, title: '', caption: '', imageUrl: '' });
      load();
    }
  };

  const toggleField = async (item: GalleryImage, patch: Partial<GalleryImage>) => {
    await fetch('/api/gallery', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: item.id, patch }),
    });
    load();
  };

  const handleBulkAction = async (patch: Partial<GalleryImage>) => {
    if (selectedIds.size === 0) return;
    await fetch('/api/gallery', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'BULK_UPDATE',
        ids: Array.from(selectedIds),
        patch,
      }),
    });
    setSelectedIds(new Set());
    setNotice('Bulk gallery update applied.');
    load();
  };

  const handleDelete = async (id: string) => {
    await fetch(`/api/gallery?id=${id}`, { method: 'DELETE' });
    setNotice('Removed photograph from gallery.');
    load();
  };

  const categories = Array.from(new Set(gallery.map((g) => g.category)));
  const filtered = gallery.filter((g) => {
    if (categoryFilter !== 'ALL' && g.category !== categoryFilter) return false;
    const q = search.trim().toLowerCase();
    if (q && !g.title.toLowerCase().includes(q) && !(g.caption || '').toLowerCase().includes(q)) {
      return false;
    }
    return true;
  });

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              GALLERY &amp; MEDIA CURATION
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] mt-1">
              Gallery Photographs ({gallery.length})
            </h1>
          </div>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        {/* Add New Photograph with MediaPicker */}
        <form
          onSubmit={handleAdd}
          className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4"
        >
          <p className="font-heading text-base font-bold text-[#171717] flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-[#805A12]" />
            <span>Add Photograph to Gallery</span>
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717] block">Photo Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Stage Recognition Moment"
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
              />
            </div>
            <MediaPickerField
              label="Photograph *"
              value={form.imageUrl}
              category="GALLERY"
              onChange={(url) => setForm({ ...form, imageUrl: url })}
            />
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717] block">Category</label>
              <input
                type="text"
                list="gal-cats"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
              />
              <datalist id="gal-cats">
                <option value="Event Highlights" />
                <option value="Awards & Recognition" />
                <option value="Keynote & Stage" />
                <option value="Networking & Community" />
                <option value="Celebration Moments" />
                <option value="Cake Creations" />
                <option value="Baking Moments" />
                <option value="Cake Art" />
              </datalist>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717] block">Caption</label>
              <input
                type="text"
                value={form.caption}
                onChange={(e) => setForm({ ...form, caption: e.target.value })}
                placeholder="Brief editorial caption..."
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717] block">Event</label>
              <select
                value={form.eventId}
                onChange={(e) => setForm({ ...form, eventId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="">General Collection</option>
                {events.map((evt) => (
                  <option key={evt.id} value={evt.id}>
                    {evt.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#171717] block">Album</label>
              <select
                value={form.albumId}
                onChange={(e) => setForm({ ...form, albumId: e.target.value })}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
              >
                <option value="">No Album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-4 text-xs font-semibold">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Publish Immediately</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isFeatured}
                  onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
                  className="accent-[#292929]"
                />
                <span>Feature in Hero</span>
              </label>
            </div>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold cursor-pointer"
            >
              Add to Gallery
            </button>
          </div>
        </form>

        {/* Filter & Bulk Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-[12px] border border-[#E2E8F0]">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            <div className="relative min-w-[200px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search photographs..."
                className="pl-9 pr-3 py-2 rounded-[8px] border border-[#E2E8F0] text-xs"
              />
            </div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-xs bg-white"
            >
              <option value="ALL">All Categories ({gallery.length})</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {selectedIds.size > 0 && (
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#805A12]">{selectedIds.size} selected:</span>
              <button
                type="button"
                onClick={() => handleBulkAction({ isPublished: true })}
                className="px-3 py-1.5 rounded bg-[#DCFCE7] text-[#15803D] font-semibold cursor-pointer"
              >
                Publish
              </button>
              <button
                type="button"
                onClick={() => handleBulkAction({ isPublished: false })}
                className="px-3 py-1.5 rounded bg-[#F1F5F9] text-[#64748B] font-semibold cursor-pointer"
              >
                Unpublish
              </button>
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((g) => {
            const isSelected = selectedIds.has(g.id);
            return (
              <div
                key={g.id}
                className={`bg-white rounded-[12px] overflow-hidden border transition-all ${
                  isSelected ? 'border-[#E9B44C] ring-2 ring-[#E9B44C]/30' : 'border-[#E2E8F0]'
                } shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col`}
              >
                <div className="relative h-44 bg-[#F5F5F5]">
                  <img src={g.imageUrl} alt={g.title} className="w-full h-full object-cover" />
                  <label className="absolute top-2 left-2 bg-white/95 rounded p-1 cursor-pointer shadow-sm">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => {
                        const next = new Set(selectedIds);
                        if (next.has(g.id)) next.delete(g.id);
                        else next.add(g.id);
                        setSelectedIds(next);
                      }}
                      className="accent-[#292929] block"
                    />
                  </label>
                  <span
                    className={`absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      g.isPublished ? 'bg-[#DCFCE7] text-[#15803D]' : 'bg-[#F1F5F9] text-[#64748B]'
                    }`}
                  >
                    {g.isPublished ? 'Live' : 'Hidden'}
                  </span>
                </div>
                <div className="p-3.5 flex-1 flex flex-col justify-between space-y-2.5">
                  <div>
                    <p className="font-heading text-sm font-bold text-[#171717] line-clamp-1">{g.title}</p>
                    <p className="text-[11px] text-[#805A12] font-semibold">{g.category}</p>
                    {g.caption && <p className="text-xs text-[#64748B] line-clamp-2 mt-1">{g.caption}</p>}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleField(g, { isPublished: !g.isPublished })}
                        title={g.isPublished ? 'Unpublish' : 'Publish'}
                        className="p-1.5 rounded border border-[#E2E8F0] hover:bg-[#FAFAFA] text-[#292929] cursor-pointer"
                      >
                        {g.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleField(g, { isFeatured: !g.isFeatured })}
                        title="Toggle Featured"
                        className={`p-1.5 rounded border cursor-pointer ${
                          g.isFeatured
                            ? 'border-[#E9B44C] bg-[#FFFAF0] text-[#805A12]'
                            : 'border-[#E2E8F0] text-[#64748B]'
                        }`}
                      >
                        <Star className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDelete(g.id)}
                      className="p-1.5 rounded border border-[#FECACA] text-[#DC2626] hover:bg-[#FEE2E2] cursor-pointer"
                      aria-label="Delete photo"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </AdminShell>
  );
}
