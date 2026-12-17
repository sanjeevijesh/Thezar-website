'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface UseMagneticCursorOptions {
  enabled: boolean;
}

const CURSOR_SIZE = 76;
const EDGE_MARGIN = 10;

/**
 * Shared spring-interpolated pointer tracker for gallery photographs.
 * Automatically activates only on fine-pointer hover devices and updates the
 * cursor DOM element via requestAnimationFrame without React state churn.
 */
export function useMagneticCursor({ enabled }: UseMagneticCursorOptions) {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef({ x: -200, y: -200 });
  const currentRef = useRef({ x: -200, y: -200 });
  const activeRef = useRef(false);
  const rafRef = useRef<number | null>(null);
  const [canUseFinePointer, setCanUseFinePointer] = useState(false);
  const [isHoveringPhoto, setIsHoveringPhoto] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
    const sync = () =>
      setCanUseFinePointer(mq.matches && (window.innerWidth || 0) >= 768);
    sync();
    mq.addEventListener('change', sync);
    window.addEventListener('resize', sync, { passive: true });
    return () => {
      mq.removeEventListener('change', sync);
      window.removeEventListener('resize', sync);
    };
  }, []);

  const isSupported = enabled && canUseFinePointer;

  useEffect(() => {
    if (!isSupported) {
      setIsHoveringPhoto(false);
      activeRef.current = false;
      return;
    }

    const animate = () => {
      const node = cursorRef.current;
      if (!node) {
        rafRef.current = null;
        return;
      }

      const dx = targetRef.current.x - currentRef.current.x;
      const dy = targetRef.current.y - currentRef.current.y;

      currentRef.current.x += dx * 0.22;
      currentRef.current.y += dy * 0.22;

      const half = CURSOR_SIZE / 2;
      const maxX = Math.max(EDGE_MARGIN, (window.innerWidth || 1200) - CURSOR_SIZE - EDGE_MARGIN);
      const maxY = Math.max(EDGE_MARGIN, (window.innerHeight || 800) - CURSOR_SIZE - EDGE_MARGIN);
      const clampedX = Math.max(EDGE_MARGIN, Math.min(maxX, currentRef.current.x - half));
      const clampedY = Math.max(EDGE_MARGIN, Math.min(maxY, currentRef.current.y - half));
      const scale = activeRef.current ? 1 : 0.45;

      node.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) scale(${scale})`;

      if (activeRef.current || Math.abs(dx) > 0.3 || Math.abs(dy) > 0.3) {
        rafRef.current = window.requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    const startLoop = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(animate);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      targetRef.current = { x: e.clientX, y: e.clientY };
      if (!activeRef.current) {
        currentRef.current = { x: e.clientX, y: e.clientY };
      }
      startLoop();
    };

    const onScrollOrBlur = () => {
      if (activeRef.current) {
        activeRef.current = false;
        setIsHoveringPhoto(false);
        startLoop();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScrollOrBlur, { passive: true });
    window.addEventListener('resize', onScrollOrBlur, { passive: true });
    window.addEventListener('blur', onScrollOrBlur);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScrollOrBlur);
      window.removeEventListener('resize', onScrollOrBlur);
      window.removeEventListener('blur', onScrollOrBlur);
    };
  }, [isSupported]);

  const handlePhotoEnter = useCallback(
    (clientX: number, clientY: number) => {
      if (!isSupported) return;
      targetRef.current = { x: clientX, y: clientY };
      if (!activeRef.current) {
        currentRef.current = { x: clientX, y: clientY };
      }
      activeRef.current = true;
      setIsHoveringPhoto(true);
    },
    [isSupported]
  );

  const handlePhotoLeave = useCallback(() => {
    activeRef.current = false;
    setIsHoveringPhoto(false);
  }, []);

  return {
    cursorRef,
    isSupported,
    isHoveringPhoto,
    handlePhotoEnter,
    handlePhotoLeave,
  };
}
