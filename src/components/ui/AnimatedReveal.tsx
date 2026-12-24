'use client';

import React, { useEffect, useRef } from 'react';
import { animate, stagger } from 'animejs';

interface AnimatedRevealProps {
  children: React.ReactNode;
  className?: string;
  staggerSelector?: string;
  delay?: number;
  yOffset?: number;
}

export function AnimatedReveal({
  children,
  className = '',
  staggerSelector,
  delay = 0,
  yOffset = 22,
}: AnimatedRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const hasAnimated = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || hasAnimated.current) return;

    const runAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const targets = staggerSelector ? el.querySelectorAll(staggerSelector) : el;
      if (staggerSelector && (targets as NodeListOf<Element>).length === 0) return;

      animate(targets, {
        opacity: [0, 1],
        translateY: [yOffset, 0],
        duration: 650,
        delay: staggerSelector ? stagger(85, { start: delay }) : delay,
        ease: 'outExpo',
      });
    };

    if (typeof IntersectionObserver === 'undefined') {
      runAnimation();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          runAnimation();
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '80px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [staggerSelector, delay, yOffset]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
