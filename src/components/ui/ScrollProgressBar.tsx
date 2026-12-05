'use client';

/**
 * ScrollProgressBar — global crimson laser scroll-progress indicator.
 *
 * Mounted once in RootLayout. Tracks scroll progress of the current page
 * via a native scroll listener (passive). Updates via direct DOM mutation —
 * no React re-renders. Resets on route change via pathname watch.
 *
 * Visual: 3px fixed bar at top of viewport, scaleX(0→1) from left.
 * Crimson brand colour with layered glow. Visible in both themes.
 * No text, no percentage, no label.
 */

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

export default function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Reset on route change
  useEffect(() => {
    if (barRef.current) {
      barRef.current.style.transform = 'scaleX(0)';
    }
  }, [pathname]);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    function update() {
      const doc = document.documentElement;
      const scrolled = Math.max(doc.scrollTop, document.body.scrollTop);
      const total = doc.scrollHeight - doc.clientHeight;
      const pct = total > 0 ? scrolled / total : 0;
      if (bar) bar.style.transform = `scaleX(${pct})`;
    }

    // Initial value for current page
    update();

    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [pathname]); // re-attach on each route so the new page's scroll is tracked

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '3px',
        zIndex: 9999,
        pointerEvents: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Background track — faint, visible in light mode */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'var(--accent-dim)',
        }}
      />
      {/* Active laser */}
      <div
        ref={barRef}
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: 'left center',
          transform: 'scaleX(0)',
          background:
            'linear-gradient(90deg, var(--accent) 0%, var(--accent) 85%, transparent 100%)',
          boxShadow:
            '0 0 8px 1px var(--accent), 0 0 18px 2px var(--accent-glow)',
          willChange: 'transform',
        }}
      />
    </div>
  );
}
