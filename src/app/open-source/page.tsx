'use client';

/**
 * Open Source page — /open-source
 *
 * Animations (all GSAP, no new libraries):
 *
 *  Heading (repeating ~6 s cycle):
 *    fade-up in (0.8 s) → hold (3.6 s) → fade-out down (0.5 s) → reset → repeat
 *    Uses gsap.delayedCall to schedule the next cycle cleanly — no flicker.
 *
 *  Subtitle word-by-word reveal (repeating ~7 s cycle, independent):
 *    Each word staggered 0.08 s apart, translateY -14→0 + opacity 0→1.
 *    After all words settle: hold 4 s → fade all words out → restart.
 *
 *  Cards: CSS float animation (os-float keyframes) with staggered delays.
 *
 * All classes prefixed `os-` — no bleed into other pages.
 * Back button: removed (was already removed in previous commit).
 */

import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { pullRequests } from '@/data/openSource';
import gsap from 'gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

// ─── Subtitle text — split into words for per-word animation ─────────────────
const SUBTITLE_WORDS = 'CONTRIBUTIONS ACROSS THE OPEN SOURCE LANDSCAPE'.split(' ');

function StatusBadge({ status }: { status: string }) {
  if (status === 'merged') {
    return (
      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/15 text-green-500 border border-green-500/30">
        MERGED
      </span>
    );
  }
  return (
    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400 border border-amber-500/30">
      IN REVIEW
    </span>
  );
}

export default function OpenSourcePage() {
  const visible       = pullRequests.filter(pr => pr.visible);
  const headingRef    = useRef<HTMLHeadingElement>(null);
  const wordRefs      = useRef<(HTMLSpanElement | null)[]>([]);
  const reduced       = useReducedMotion();

  // ── Heading: repeating ~6s fade-up cycle ──────────────────────────────────
  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    // Keep a reference to the scheduled next-cycle call so we can cancel it
    let nextCall: gsap.core.Tween | null = null;

    function runCycle() {
      if (!el) return;
      // Reset to start position (invisible, below)
      gsap.set(el, { opacity: 0, y: 44 });

      const tl = gsap.timeline({
        onComplete: () => {
          // Schedule next cycle so total period ≈ 6 s
          // in-duration(0.8) + hold(3.6) + out-duration(0.5) + gap(1.1) ≈ 6 s
          nextCall = gsap.delayedCall(1.1, runCycle) as unknown as gsap.core.Tween;
        },
      });

      tl.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
        .to(el, { opacity: 1, duration: 3.6, ease: 'none' })
        .to(el, { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' });
    }

    // First run after a short mount delay
    const init = gsap.delayedCall(0.2, runCycle) as unknown as gsap.core.Tween;

    return () => {
      init.kill();
      nextCall?.kill();
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'all' });
    };
  }, [reduced]);

  // ── Subtitle: repeating ~7s word-by-word reveal ────────────────────────────
  useEffect(() => {
    const words = wordRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!words.length) return;

    if (reduced) {
      gsap.set(words, { opacity: 1, y: 0 });
      return;
    }

    let nextCall: gsap.core.Tween | null = null;

    function runCycle() {
      // Reset all words
      gsap.set(words, { opacity: 0, y: 14 });

      const tl = gsap.timeline({
        onComplete: () => {
          // Stagger-in duration ≈ words.length × 0.08 + 0.3 ≈ 0.78 s
          // hold 4 s + fade-out 0.4 s + gap 1.72 s ≈ 7 s total
          nextCall = gsap.delayedCall(1.72, runCycle) as unknown as gsap.core.Tween;
        },
      });

      // Stagger each word up + fade in
      tl.to(words, {
        opacity: 1,
        y: 0,
        duration: 0.3,
        ease: 'power2.out',
        stagger: 0.08,
      })
      // Hold all visible
      .to(words, { opacity: 1, duration: 4, ease: 'none' })
      // Fade all out together
      .to(words, { opacity: 0, y: -8, duration: 0.4, ease: 'power2.in', stagger: 0 });
    }

    // Start slightly after heading so they don't feel synchronised
    const init = gsap.delayedCall(0.5, runCycle) as unknown as gsap.core.Tween;

    return () => {
      init.kill();
      nextCall?.kill();
      gsap.killTweensOf(words);
    };
  }, [reduced]);

  return (
    <main id="main-content" className="os-page">
      <div className="os-inner">

        {/* ── Heading ── */}
        <h1
          ref={headingRef}
          className="os-heading"
          aria-label="Open Source"
          suppressHydrationWarning
        >
          <span className="cert-heading-white">OPEN&nbsp;</span>
          <span className="cert-heading-crimson">SOURCE</span>
        </h1>

        {/* ── Subtitle — rendered word-by-word for GSAP stagger ── */}
        <p className="os-subtitle" aria-label="Contributions across the open source landscape">
          {SUBTITLE_WORDS.map((word, i) => (
            <span
              key={i}
              ref={el => { wordRefs.current[i] = el; }}
              className="os-subtitle-word"
              suppressHydrationWarning
              aria-hidden="true"
            >
              {word}
              {i < SUBTITLE_WORDS.length - 1 ? '\u00A0' : ''}
            </span>
          ))}
        </p>

        {/* ── Achievements-style divider + glowing diamond ── */}
        <div className="os-divider-row" aria-hidden="true">
          <div className="cert-divider-line" />
          <div className="cert-divider-diamond" />
          <div className="cert-divider-line" />
        </div>

        {/* ── Cards ── */}
        <div className="os-cards">
          {visible.map((pr, i) => (
            <div
              key={pr.id}
              className={`os-card os-card-float-${i + 1}`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <span
                    className="text-xs text-[var(--text-muted)]"
                    style={{ fontFamily: 'var(--font-mono)' }}
                  >
                    {pr.repo}#{pr.prNumber}
                  </span>
                  <StatusBadge status={pr.status} />
                </div>
                <h3 className="text-[var(--text)] font-medium mb-1">{pr.title}</h3>
                <p className="text-sm text-[var(--text-muted)]">{pr.description}</p>
              </div>
              <a
                href={pr.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View PR ${pr.prNumber} on GitHub`}
                className="text-[var(--text-muted)] hover:text-[var(--accent)] mt-1 shrink-0"
              >
                <ExternalLink size={18} />
              </a>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
