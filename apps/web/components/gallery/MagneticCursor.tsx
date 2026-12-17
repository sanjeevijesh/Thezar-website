'use client';

import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import styles from './styles/memory-archive.module.css';

interface MagneticCursorProps {
  cursorRef: React.RefObject<HTMLDivElement | null>;
  visible: boolean;
}

/**
 * Shared Honey Gold magnetic cursor pill ("VIEW MEMORY") rendered once for
 * fine-pointer devices hovering over archive photographs.
 */
export function MagneticCursor({ cursorRef, visible }: MagneticCursorProps) {
  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`${styles.magneticCursor} ${visible ? styles.magneticCursorVisible : ''}`}
    >
      <ArrowUpRight className="w-3.5 h-3.5 text-[#171717]" />
      <span className="font-heading text-[9px] font-extrabold leading-[1.1] tracking-[0.12em] uppercase text-center">
        VIEW
        <br />
        MEMORY
      </span>
    </div>
  );
}
