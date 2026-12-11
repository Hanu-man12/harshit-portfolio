'use client';

/**
 * Open Source page — /open-source
 *
 * Changes from original:
 *  1. Back button removed.
 *  2. Heading replaced with the same silver/crimson two-span treatment as
 *     the Achievements heading (cert-heading-white / cert-heading-crimson).
 *     Font family, size, weight and letter-spacing are identical.
 *     A GSAP fade-up runs once on mount.
 *  3. Each contribution card gets a continuous vertical float via CSS
 *     animation (os-float-N classes) with staggered delays.
 *
 * Scope: all new classes are prefixed `os-` so they cannot bleed into
 * other pages or components.
 */

import { useEffect, useRef } from 'react';
import { ExternalLink } from 'lucide-react';
import { pullRequests } from '@/data/openSource';
import gsap from 'gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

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
  const visible     = pullRequests.filter(pr => pr.visible);
  const headingRef  = useRef<HTMLHeadingElement>(null);
  const reduced     = useReducedMotion();

  // Fade-up reveal on mount — runs once
  useEffect(() => {
    const el = headingRef.current;
    if (!el || reduced) {
      if (el) gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    gsap.fromTo(
      el,
      { opacity: 0, y: 48 },
      { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', delay: 0.15 }
    );
  }, [reduced]);

  return (
    <main id="main-content" className="os-page">
      <div className="os-inner">

        {/* ── Heading ── */}
        <h1
          ref={headingRef}
          className="os-heading"
          aria-label="Open Source"
          style={{ opacity: 0 }} // GSAP animates this; prevents flash
        >
          <span className="cert-heading-white">OPEN&nbsp;</span>
          <span className="cert-heading-crimson">SOURCE</span>
        </h1>

        {/* Subtitle */}
        <p className="os-subtitle">
          Contributions to PostgreSQL ecosystem tools
        </p>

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
