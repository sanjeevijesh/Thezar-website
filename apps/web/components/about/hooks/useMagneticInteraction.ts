'use client';

import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface UseMagneticOptions {
  maxOffset?: number;
  disabled?: boolean;
}

/**
 * Provides subtle pointer-following offset (4-8px) on fine-pointer devices
 * and returns smoothly to origin on leave. Automatically disabled on touch
 * screens or when reduced motion is preferred.
 */
export function useMagneticInteraction({ maxOffset = 6, disabled = false }: UseMagneticOptions = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [canHover, setCanHover] = useState(false);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHover(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const isActive = !disabled && canHover && !prefersReducedMotion;

  useEffect(() => {
    if (!isActive) {
      setOffset({ x: 0, y: 0 });
      return;
    }

    const node = ref.current;
    if (!node) return;

    const handleMove = (e: MouseEvent) => {
      const rect = node.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      const clampedX = Math.max(-1, Math.min(1, relX)) * maxOffset;
      const clampedY = Math.max(-1, Math.min(1, relY)) * maxOffset;

      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = window.requestAnimationFrame(() => {
        setOffset({ x: clampedX, y: clampedY });
      });
    };

    const handleLeave = () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      setOffset({ x: 0, y: 0 });
    };

    node.addEventListener('mousemove', handleMove);
    node.addEventListener('mouseleave', handleLeave);

    return () => {
      node.removeEventListener('mousemove', handleMove);
      node.removeEventListener('mouseleave', handleLeave);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [isActive, maxOffset]);

  return {
    ref,
    style: {
      transform: isActive ? `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)` : 'none',
      transition: offset.x === 0 && offset.y === 0
        ? 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)'
        : 'transform 120ms ease-out',
    },
  };
}
