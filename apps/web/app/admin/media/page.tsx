'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Trash2, Copy, CheckCircle2, AlertCircle } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { MediaAsset } from '@/lib/types';

export default function AdminMediaLibraryPage() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [category, setCategory] = useState('ALL');
  const [search, setSearch] = useState('');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = (cat = category) => {
    fetch(`/api/media?category=${encodeURIComponent(cat)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.assets) setAssets(d.assets);
      });
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setNotice(null);
    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', category === 'ALL' ? 'WEBSITE_ASSET' : category);
    const res = await fetch('/api/media', { method: 'POST', body: fd });
    const d = await res.json();
    setUploading(false);
    if (!res.ok || !d.success) {
      setError(d.error || 'Upload failed');
    } else {
      setNotice(`Uploaded "${d.asset.fileName}" successfully.`);
      load();
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    const res = await fetch(`/api/media?id=${id}`, { method: 'DELETE' });
    const d = await res.json();
    if (!res.ok || !d.success) {
      setError(d.error || 'Cannot delete asset');
    } else {
      setNotice('Media asset deleted.');
      load();
    }
  };

  const filtered = assets.filter((a) => !search.trim() || a.fileName.toLowerCase().includes(search.toLowerCase()));

  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              SUPABASE STORAGE ASSET MANAGER
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Centralized Media Library
            </h1>
          </div>
          <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer min-h-[44px] transition-colors">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Media'}</span>
            <input type="file" onChange={handleUpload} accept="image/*,application/pdf,video/mp4" className="hidden" />
          </label>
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

        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search media files..."
            className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          />
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              load(e.target.value);
            }}
            className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
          >
            <option value="ALL">All Categories</option>
            <option value="EVENT_POSTER">Event Posters</option>
            <option value="HERO_BANNER">Hero Banners</option>
            <option value="GALLERY">Gallery</option>
            <option value="SPONSOR_LOGO">Sponsor Logos</option>
            <option value="WEBSITE_ASSET">Website Assets</option>
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {filtered.map((asset) => (
            <div key={asset.id} className="bg-white rounded-[12px] overflow-hidden border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] flex flex-col justify-between">
              <img src={asset.publicUrl} alt={asset.altText || asset.fileName} className="w-full h-40 object-cover bg-[#FAFAFA]" />
              <div className="p-3.5 space-y-2">
                <p className="text-xs font-semibold text-[#171717] truncate">{asset.fileName}</p>
                <p className="text-[11px] text-[#64748B]">
                  {asset.category} • {Math.round(asset.fileSizeBytes / 1024)} KB
                </p>
                <div className="flex justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(asset.publicUrl);
                      setNotice(`Copied URL for ${asset.fileName}`);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#292929] hover:text-[#805A12] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" /> Copy URL
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(asset.id)}
                    className="text-[#DC2626] p-1 cursor-pointer"
                    aria-label={`Delete ${asset.fileName}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
