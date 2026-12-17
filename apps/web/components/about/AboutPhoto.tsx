'use client';

import React, { useState } from 'react';
import animStyles from './styles/about-animations.module.css';

interface AboutPhotoProps {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  onLoaded?: () => void;
}

/**
 * Progressive photographic image wrapper with lightweight skeleton state,
 * smooth blur-to-sharp entrance, and resilient error fallback.
 */
export function AboutPhoto({
  src,
  alt,
  fallbackSrc = '/images/cake-thiruvila/hero-cake.jpg',
  className = '',
  imgClassName = '',
  priority = false,
  onLoaded,
}: AboutPhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);
  const imgRef = React.useRef<HTMLImageElement>(null);

  React.useEffect(() => {
    setCurrentSrc(src);
    setLoaded(false);
  }, [src]);

  React.useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
      onLoaded?.();
    }
  }, [currentSrc, onLoaded]);

  return (
    <div className={`relative overflow-hidden bg-[#F1F5F9] ${className}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#E2E8F0]/55 animate-pulse pointer-events-none"
        />
      )}
      <img
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        loading={priority ? 'eager' : 'eager'}
        decoding="async"
        onLoad={() => {
          setLoaded(true);
          onLoaded?.();
        }}
        onError={() => {
          if (currentSrc !== fallbackSrc) {
            setCurrentSrc(fallbackSrc);
          } else {
            setLoaded(true);
          }
        }}
        className={`w-full h-full object-cover ${animStyles.progressivePhoto} ${
          loaded ? animStyles.progressivePhotoLoaded : ''
        } ${imgClassName}`}
      />
    </div>
  );
}
