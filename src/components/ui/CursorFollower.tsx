'use client';

/**
 * CursorFollower — crimson animated mouse follower.
 *
 * Renders only on pointer-fine (mouse) devices. Never shown on touch devices.
 * Uses pointer-events:none so it never blocks clicks, drags or selections.
 *
 * Two layers, both GSAP-driven directly on DOM refs (zero React re-renders):
 *   1. dot   — small 6px circle, tight lag (0.08s)
 *   2. ring  — 32px ring, loose lag (0.14s), expands on interactive hover
 *
 * On interactive elements (a, button, [role=button]):
 *   - Ring expands to 48px and brightens.
 * On mousedown:
 *   - Brief pulse scale on the ring.
 *
 * prefers-reduced-motion: both layers hidden.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

export default function CursorFollower() {
  const dotRef  = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on pointer-fine devices (mouse / trackpad)
    const mq = window.matchMedia('(pointer: fine)');
    if (!mq.matches) return;

    // Respect reduced motion
    const rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (rmq.matches) return;

    const dot  = dotRef.current;
    const ring = ringRef.current;
    if (!dot || !ring) return;

    // Start hidden, reveal once first move seen
    dot.style.opacity  = '0';
    ring.style.opacity = '0';

    // GSAP quick-setters — fastest DOM path
    const moveDot  = gsap.quickSetter(dot,  'css');
    const moveRing = gsap.quickSetter(ring, 'css');

    // Current positions (for lag calculation)
    const dotPos  = { x: -100, y: -100 };
    const ringPos = { x: -100, y: -100 };
    let mouse = { x: -100, y: -100 };
    let revealed = false;

    function onMouseMove(e: MouseEvent) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!revealed) {
        revealed = true;
        gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
      }
    }

    // RAF loop for smooth lag
    let rafId: number;
    function loop() {
      // Dot — tight follow
      dotPos.x += (mouse.x - dotPos.x) * 0.35;
      dotPos.y += (mouse.y - dotPos.y) * 0.35;
      moveDot({ x: dotPos.x - 3, y: dotPos.y - 3 }); // offset by half dot size

      // Ring — loose follow
      ringPos.x += (mouse.x - ringPos.x) * 0.14;
      ringPos.y += (mouse.y - ringPos.y) * 0.14;

      // Ring size is controlled by CSS var set during hover
      const size = (ring?.dataset.size === 'large') ? 48 : 32;
      moveRing({ x: ringPos.x - size / 2, y: ringPos.y - size / 2 });

      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    // Interactive element detection
    function getInteractive(el: EventTarget | null): boolean {
      if (!(el instanceof Element)) return false;
      return !!(el.closest('a, button, [role="button"], input, textarea, select, label'));
    }

    function onMouseOver(e: MouseEvent) {
      if (getInteractive(e.target)) {
        if (ring) ring.dataset.size = 'large';
        gsap.to(ring, { width: 48, height: 48, opacity: 0.9, duration: 0.22, ease: 'power2.out' });
        gsap.to(dot,  { opacity: 0.5, duration: 0.15 });
      }
    }

    function onMouseOut(e: MouseEvent) {
      if (getInteractive(e.target)) {
        if (ring) ring.dataset.size = 'normal';
        gsap.to(ring, { width: 32, height: 32, opacity: 0.7, duration: 0.22, ease: 'power2.out' });
        gsap.to(dot,  { opacity: 1, duration: 0.15 });
      }
    }

    function onMouseDown() {
      gsap.to(ring, { scale: 0.75, duration: 0.1, ease: 'power2.in',
        onComplete: () => gsap.to(ring, { scale: 1, duration: 0.3, ease: 'elastic.out(1, 0.4)' }),
      });
    }

    function onMouseLeave() {
      gsap.to([dot, ring], { opacity: 0, duration: 0.3 });
      revealed = false;
    }

    function onMouseEnter() {
      if (revealed) gsap.to([dot, ring], { opacity: 1, duration: 0.3 });
    }

    window.addEventListener('mousemove',   onMouseMove);
    window.addEventListener('mouseover',   onMouseOver);
    window.addEventListener('mouseout',    onMouseOut);
    window.addEventListener('mousedown',   onMouseDown);
    document.documentElement.addEventListener('mouseleave', onMouseLeave);
    document.documentElement.addEventListener('mouseenter', onMouseEnter);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove',   onMouseMove);
      window.removeEventListener('mouseover',   onMouseOver);
      window.removeEventListener('mouseout',    onMouseOut);
      window.removeEventListener('mousedown',   onMouseDown);
      document.documentElement.removeEventListener('mouseleave', onMouseLeave);
      document.documentElement.removeEventListener('mouseenter', onMouseEnter);
    };
  }, []);

  return (
    <>
      {/* Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: 'var(--accent)',
          boxShadow: '0 0 6px 1px var(--accent)',
          pointerEvents: 'none',
          zIndex: 99999,
          willChange: 'transform',
          opacity: 0,
        }}
      />
      {/* Ring */}
      <div
        ref={ringRef}
        aria-hidden="true"
        data-size="normal"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: 32,
          height: 32,
          borderRadius: '50%',
          border: '1.5px solid var(--accent)',
          boxShadow: '0 0 8px 1px var(--accent-glow)',
          pointerEvents: 'none',
          zIndex: 99998,
          willChange: 'transform',
          opacity: 0,
        }}
      />
    </>
  );
}
