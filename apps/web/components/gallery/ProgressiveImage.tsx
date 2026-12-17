'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ImageOff, Play } from 'lucide-react';
import styles from './styles/memory-archive.module.css';

interface ProgressiveImageProps {
  src: string;
  alt: string;
  mediaKind: 'photo' | 'video';
  priority?: boolean;
  onLoaded?: (naturalWidth: number, naturalHeight: number) => void;
}

/**
 * Progressive media renderer: reserves exact container dimensions with a
 * neutral shimmer skeleton, fades and sharpens smoothly when loaded, and
 * gracefully handles failed media requests without broken icons.
 */
export function ProgressiveImage({
  src,
  alt,
  mediaKind,
  priority = false,
  onLoaded,
}: ProgressiveImageProps) {
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
    const img = imgRef.current;
    if (mediaKind === 'photo' && img && img.complete) {
      if (img.naturalWidth > 0) {
        setLoaded(true);
        onLoaded?.(img.naturalWidth, img.naturalHeight);
      } else {
        setFailed(true);
        setLoaded(true);
        onLoaded?.(4, 3);
      }
    }
  }, [src, mediaKind]);

  if (mediaKind === 'video') {
    return (
      <div className="relative w-full h-full bg-[#171717]">
        <video
          src={src}
          muted
          playsInline
          preload="metadata"
          onLoadedMetadata={(e) => {
            setLoaded(true);
            const v = e.currentTarget;
            onLoaded?.(v.videoWidth || 16, v.videoHeight || 9);
          }}
          onError={() => {
            setFailed(true);
            setLoaded(true);
            onLoaded?.(16, 9);
          }}
          className={`${styles.galleryImage} ${loaded ? styles.galleryImageLoaded : ''}`}
        />
        <span
          aria-hidden="true"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#171717]/80 text-white border border-white/25 flex items-center justify-center"
        >
          <Play className="w-3.5 h-3.5 fill-current text-[#E9B44C]" />
        </span>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#F5F5F5]">
      {!loaded && !failed && (
        <div className={styles.skeletonShimmer} aria-hidden="true" />
      )}

      {failed ? (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-4 text-center bg-[#FAFAFA] text-[#64748B]">
          <ImageOff className="w-5 h-5 text-[#94A3B8]" />
          <span className="text-xs font-medium line-clamp-1">{alt}</span>
        </div>
      ) : (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={(e) => {
            const target = e.currentTarget;
            setLoaded(true);
            onLoaded?.(target.naturalWidth || 4, target.naturalHeight || 3);
          }}
          onError={() => {
            setFailed(true);
            setLoaded(true);
            onLoaded?.(4, 3);
          }}
          className={`${styles.galleryImage} ${loaded ? styles.galleryImageLoaded : ''}`}
        />
      )}
    </div>
  );
}
