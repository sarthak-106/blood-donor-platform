'use client';

import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

interface SplitTextProps {
  text: string;
  className?: string;
  delay?: number;
  duration?: number;
}

export function SplitText({
  text,
  className = '',
  delay = 45,
  duration = 700,
}: SplitTextProps) {
  const containerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const chars = el.querySelectorAll('.split-char');
    if (!chars.length) return;

    const anim = animate(chars, {
      opacity: [0, 1],
      translateY: [24, 0],
      rotateX: [-35, 0],
      duration,
      delay: stagger(delay),
      ease: 'outExpo',
    });

    return () => {
      anim.pause();
    };
  }, [text, delay, duration]);

  const words = text.split(' ');

  return (
    <span ref={containerRef} className={`inline-block ${className}`} style={{ perspective: '600px' }}>
      {words.map((word, wIdx) => (
        <span key={wIdx} className="inline-block whitespace-nowrap mr-[0.26em] last:mr-0">
          {word.split('').map((char, cIdx) => (
            <span
              key={`${wIdx}-${cIdx}`}
              className="split-char inline-block opacity-0 will-change-transform"
              style={{ transformOrigin: 'bottom center' }}
            >
              {char}
            </span>
          ))}
        </span>
      ))}
    </span>
  );
}
