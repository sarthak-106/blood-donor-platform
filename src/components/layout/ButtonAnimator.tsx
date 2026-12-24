'use client';

import { useEffect } from 'react';
import { animate } from 'animejs';

const BUTTON_SELECTOR =
  'button:not(:disabled), [role="button"], a[class*="rounded-full"], a[class*="rounded-2xl"], a[class*="rounded-xl"]';

export function ButtonAnimator() {
  useEffect(() => {
    let activeTarget: HTMLElement | null = null;

    const getTarget = (eventTarget: EventTarget | null): HTMLElement | null => {
      if (!(eventTarget instanceof Element)) return null;
      const el = eventTarget.closest(BUTTON_SELECTOR);
      if (!(el instanceof HTMLElement)) return null;
      if (el.dataset.noAnime === 'true') return null;
      return el;
    };

    const handlePointerOver = (e: PointerEvent) => {
      const target = getTarget(e.target);
      if (!target || target === activeTarget) return;
      if (activeTarget && !activeTarget.contains(target)) {
        animate(activeTarget, {
          scale: 1,
          translateY: 0,
          duration: 240,
          ease: 'outQuad',
        });
      }
      activeTarget = target;
      animate(target, {
        scale: 1.03,
        translateY: -2,
        duration: 260,
        ease: 'outBack(1.7)',
      });
    };

    const handlePointerOut = (e: PointerEvent) => {
      const target = getTarget(e.target);
      if (!target || target !== activeTarget) return;
      const related = e.relatedTarget instanceof Node ? e.relatedTarget : null;
      if (related && target.contains(related)) return;
      activeTarget = null;
      animate(target, {
        scale: 1,
        translateY: 0,
        duration: 260,
        ease: 'outQuad',
      });
    };

    const handlePointerDown = (e: PointerEvent) => {
      const target = getTarget(e.target);
      if (!target) return;
      animate(target, {
        scale: [1.03, 0.94, 1],
        translateY: [0, 1, 0],
        duration: 320,
        ease: 'outElastic(1, .65)',
      });
    };

    document.addEventListener('pointerover', handlePointerOver, { passive: true });
    document.addEventListener('pointerout', handlePointerOut, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });

    return () => {
      document.removeEventListener('pointerover', handlePointerOver);
      document.removeEventListener('pointerout', handlePointerOut);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return null;
}
