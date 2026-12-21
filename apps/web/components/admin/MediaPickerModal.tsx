'use client';

import React, { useEffect, useState } from 'react';
import { Upload, Search, Check, X, Image as ImageIcon, FolderOpen, Loader2 } from 'lucide-react';
import type { MediaAsset } from '@/lib/types';
import { uploadMediaAsset } from '@/lib/client-upload';

interface MediaPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAsset) => void;
  defaultCategory?: string;
  title?: string;
}

/**
 * Reusable Media Picker modal backed by /api/media (Supabase Storage + Media Library).
 * Allows browsing/searching existing assets OR uploading new files right inline.
 */
export function MediaPickerModal({
  isOpen,
  onClose,
  onSelect,
  defaultCategory = 'ALL',
  title = 'Select or Upload Media',
}: MediaPickerModalProps) {
  const [tab, setTab] = useState<'library' | 'upload'>('library');
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [category, setCategory] = useState(defaultCategory);
  const [search, setSearch] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [altText, setAltText] = useState('');

  const loadAssets = (cat = category) => {
    setLoading(true);
    fetch(`/api/media?category=${encodeURIComponent(cat)}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.assets) setAssets(d.assets.filter((a: MediaAsset) => !a.isArchived));
      })
      .catch(() => setError('Could not load media library'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (isOpen) {
      setError(null);
      loadAssets(category);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    const result = await uploadMediaAsset(file, {
      category: category === 'ALL' ? 'WEBSITE_ASSET' : category,
      altText: altText || file.name.replace(/\.[^/.]+$/, ''),
    });
    setUploading(false);
    e.target.value = '';
    if (result.error || !result.asset) {
      setError(result.error || 'Upload failed');
    } else {
      onSelect(result.asset);
      onClose();
    }
  };

  const filtered = assets.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.fileName.toLowerCase().includes(q) ||
      (a.title || '').toLowerCase().includes(q) ||
      (a.altText || '').toLowerCase().includes(q) ||
      a.folder.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-[120] bg-black/60 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="bg-white rounded-[14px] w-full max-w-4xl max-h-[88vh] flex flex-col border border-[#E2E8F0] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E2E8F0] flex items-center justify-between gap-4 bg-[#FAFAFA]">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#171717]">{title}</h2>
            <p className="text-xs text-[#64748B]">
              Pick an existing published asset or upload directly to Supabase Storage.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="p-2 rounded-[8px] border border-[#E2E8F0] bg-white text-[#292929] hover:bg-[#FAFAFA] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-3 border-b border-[#E2E8F0] flex items-center gap-2 bg-white">
          <button
            type="button"
            onClick={() => setTab('library')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'library'
                ? 'border-[#E9B44C] text-[#171717]'
                : 'border-transparent text-[#64748B] hover:text-[#171717]'
            }`}
          >
            <FolderOpen className="w-3.5 h-3.5" />
            <span>Media Library ({filtered.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('upload')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
              tab === 'upload'
                ? 'border-[#E9B44C] text-[#171717]'
                : 'border-transparent text-[#64748B] hover:text-[#171717]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload New File</span>
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-4 p-3 rounded-[8px] bg-[#FEE2E2] text-[#DC2626] text-xs font-medium">
            {error}
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {tab === 'library' ? (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search filename, alt text, or folder..."
                    className="w-full pl-9 pr-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm focus:border-[#292929] focus:outline-none"
                  />
                </div>
                <select
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    loadAssets(e.target.value);
                  }}
                  className="px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-sm bg-white"
                >
                  <option value="ALL">All Categories</option>
                  <option value="HERO_BANNER">Hero Banners</option>
                  <option value="EVENT_POSTER">Event Posters</option>
                  <option value="GALLERY">Gallery</option>
                  <option value="WEBSITE_ASSET">Website Assets</option>
                  <option value="SPONSOR_LOGO">Sponsor Logos</option>
                </select>
              </div>

              {loading ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-32 rounded-[8px] bg-[#F1F5F9] animate-pulse" />
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#64748B]">
                  No matching media assets found. Try uploading a new image.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
                  {filtered.map((asset) => (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => {
                        onSelect(asset);
                        onClose();
                      }}
                      className="group text-left rounded-[10px] border border-[#E2E8F0] hover:border-[#E9B44C] overflow-hidden bg-white shadow-sm hover:shadow-md transition-all cursor-pointer"
                    >
                      <div className="relative h-28 bg-[#F5F5F5] overflow-hidden">
                        <img
                          src={asset.publicUrl}
                          alt={asset.altText || asset.fileName}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <span className="opacity-0 group-hover:opacity-100 absolute top-2 right-2 w-6 h-6 rounded-full bg-[#E9B44C] text-[#171717] inline-flex items-center justify-center transition-opacity">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </div>
                      <div className="p-2.5">
                        <p className="text-xs font-semibold text-[#171717] truncate">
                          {asset.title || asset.fileName}
                        </p>
                        <p className="text-[10px] text-[#64748B] truncate">{asset.category}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="max-w-md mx-auto py-8 space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-[#171717] block">
                  Alternative Text (Accessibility &amp; SEO)
                </label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Describe this photograph cleanly..."
                  className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] text-sm"
                />
              </div>

              <label className="flex flex-col items-center justify-center gap-3 p-8 rounded-[12px] border-2 border-dashed border-[#CBD5E1] hover:border-[#E9B44C] bg-[#FAFAFA] cursor-pointer transition-colors text-center">
                {uploading ? (
                  <>
                    <Loader2 className="w-8 h-8 text-[#805A12] animate-spin" />
                    <span className="text-sm font-semibold text-[#171717]">Uploading asset...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="w-8 h-8 text-[#805A12]" />
                    <span className="text-sm font-semibold text-[#171717]">
                      Click to choose JPEG, PNG, or WebP image
                    </span>
                    <span className="text-xs text-[#64748B]">Auto-optimized for web · Saved to Media Library</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileUpload}
                  disabled={uploading}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface MediaPickerFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: string;
  placeholder?: string;
}

/**
 * Compact image input + preview thumbnail + direct "Upload" from computer & "Library" Media Picker buttons.
 */
export function MediaPickerField({
  label,
  value,
  onChange,
  category = 'WEBSITE_ASSET',
  placeholder = '/images/...',
}: MediaPickerFieldProps) {
  const [open, setOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleDirectUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError(null);
    const result = await uploadMediaAsset(file, {
      category: category === 'ALL' ? 'WEBSITE_ASSET' : category,
      altText: label || file.name.replace(/\.[^/.]+$/, ''),
    });
    setUploading(false);
    e.target.value = '';
    if (result.error || !result.asset) {
      setUploadError(result.error || 'Upload failed');
    } else {
      onChange(result.asset.publicUrl);
    }
  };

  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-[#171717] block">{label}</label>
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-[180px]">
          {value && (
            <img
              src={value}
              alt={label}
              className="w-11 h-9 rounded-[6px] object-cover border border-[#E2E8F0] shrink-0 bg-[#F5F5F5]"
            />
          )}
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full min-w-0 px-3 py-2 rounded-[8px] border border-[#E2E8F0] text-xs bg-white focus:border-[#292929] focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <label
            title="Upload image directly from your computer"
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-[8px] bg-[#292929] hover:bg-[#171717] text-white text-xs font-semibold shrink-0 cursor-pointer transition-colors ${
              uploading ? 'opacity-60 pointer-events-none' : ''
            }`}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#E9B44C]" />
            ) : (
              <Upload className="w-3.5 h-3.5 text-[#E9B44C]" />
            )}
            <span>{uploading ? 'Uploading...' : 'Upload'}</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              onChange={handleDirectUpload}
              disabled={uploading}
              className="hidden"
            />
          </label>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-[8px] border border-[#E2E8F0] bg-[#FAFAFA] hover:border-[#E9B44C] hover:bg-[#FFFAF0] text-xs font-semibold text-[#171717] shrink-0 cursor-pointer transition-colors"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#805A12]" />
            <span>Library</span>
          </button>
        </div>
      </div>

      {uploadError && (
        <p className="text-[11px] text-[#DC2626] font-medium">{uploadError}</p>
      )}

      <MediaPickerModal
        isOpen={open}
        onClose={() => setOpen(false)}
        defaultCategory={category}
        onSelect={(asset) => onChange(asset.publicUrl)}
      />
    </div>
  );
}
