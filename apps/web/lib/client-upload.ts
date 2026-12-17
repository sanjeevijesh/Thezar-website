import type { MediaAsset } from '@/lib/types';

const VERCEL_SAFE_MAX_BYTES = 4 * 1024 * 1024; // Keep under Vercel's 4.5 MB serverless request body cap

async function optimizeImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/gif') {
    return file;
  }
  if (file.size <= 3.2 * 1024 * 1024) {
    return file;
  }

  const bitmapUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unable to read image file.'));
      el.src = bitmapUrl;
    });

    const maxDim = 2400;
    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const qualities = [0.86, 0.76, 0.66];
    for (const q of qualities) {
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/jpeg', q)
      );
      if (blob && (blob.size <= VERCEL_SAFE_MAX_BYTES || q === qualities[qualities.length - 1])) {
        const cleanName = file.name.replace(/\.[^/.]+$/, '') + '.jpg';
        return new File([blob], cleanName, { type: 'image/jpeg' });
      }
    }
    return file;
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

/**
 * Optimizes large images in-browser to avoid Vercel 413 payload limits and uploads to /api/media.
 */
export async function uploadMediaAsset(
  rawFile: File,
  options: { category?: string; altText?: string } = {}
): Promise<{ asset?: MediaAsset; error?: string }> {
  try {
    const file = await optimizeImageForUpload(rawFile);
    if (file.size > VERCEL_SAFE_MAX_BYTES) {
      return {
        error: `File is ${(file.size / (1024 * 1024)).toFixed(1)} MB (max 4.0 MB per upload). Please choose a smaller file.`,
      };
    }

    const fd = new FormData();
    fd.append('file', file);
    fd.append('category', options.category || 'WEBSITE_ASSET');
    fd.append('altText', options.altText || rawFile.name.replace(/\.[^/.]+$/, ''));

    const res = await fetch('/api/media', { method: 'POST', body: fd });
    const rawText = await res.text();

    let parsed: { success?: boolean; asset?: MediaAsset; error?: string } | null = null;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      parsed = null;
    }

    if (!res.ok || !parsed?.success || !parsed.asset) {
      if (res.status === 413) {
        return { error: 'Image is too large for server upload (413). Please try a smaller image under 4 MB.' };
      }
      return {
        error: parsed?.error || (rawText ? `Upload failed (HTTP ${res.status}): ${rawText.slice(0, 120)}` : `Upload failed (HTTP ${res.status})`),
      };
    }

    return { asset: parsed.asset };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : 'Upload failed due to a network error.',
    };
  }
}
