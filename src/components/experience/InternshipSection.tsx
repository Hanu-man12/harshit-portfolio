'use client';

/**
 * InternshipSection
 *
 * Heading: INTERNSHIP — split "INTERN" (white) + "SHIP" (crimson), matching the
 *   cert-heading-white / cert-heading-crimson pattern used in Open Source and
 *   Certificates sections.
 *
 * Animation: Crimson Laser Etching — a 2px laser line sweeps left→right while
 *   individual chars illuminate via GSAP stagger. Repeats every ~6 s while in
 *   viewport. Respects prefers-reduced-motion. Cleaned up on unmount.
 *
 * Divider: exact cert-divider-row / cert-divider-line / cert-divider-diamond pattern.
 *
 * Card: wrapped in <BorderGlow> with crimson palette.
 *   Desktop: two-column (info left, certificate image right).
 *   Mobile: stacked vertically.
 *
 * Certificate image: clickable → full-screen modal (Escape or backdrop to close).
 *
 * Scroll entrance: IntersectionObserver (10 % threshold, fires once).
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import BorderGlow from '@/components/ui/BorderGlow';
import { useReducedMotion } from '@/lib/useReducedMotion';

// ─── Heading split ────────────────────────────────────────────────────────────
// INTERN (white) + SHIP (crimson), mirroring the convention used in Open Source
// (OPEN white + SOURCE crimson) where the first logical part is white and the
// stylised suffix is crimson.
const WHITE_CHARS  = 'INTERN'.split('');
const CRIMSON_CHARS = 'SHIP'.split('');
const ALL_TEXT     = 'INTERNSHIP';

// ─── Detail rows ─────────────────────────────────────────────────────────────
const DETAILS = [
  { label: 'Program',          value: 'Internship Training' },
  { label: 'Domain',           value: 'Cloud Computing with AWS' },
  { label: 'Duration',         value: '6 Months' },
  { label: 'Period',           value: 'July 2025 – December 2025' },
  { label: 'Certificate Date', value: '28 January 2026' },
];

// ─── Certificate modal ────────────────────────────────────────────────────────
function CertModal({ onClose }: { onClose: () => void }) {
  // Lock body scroll while open
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, []);

  // Escape key closes modal
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  return (
    <div
      className="intern-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Certificate full view"
      onClick={onClose}
    >
      <div
        className="intern-modal-panel"
        onClick={e => e.stopPropagation()}
      >
        <button
          className="intern-modal-close"
          onClick={onClose}
          aria-label="Close certificate view"
        >
          ✕
        </button>
        <div className="intern-modal-img-wrap">
          <Image
            src="/images/internships/techno-billion-ai-aws-certificate.png"
            alt="Cloud Computing with AWS – Techno Billion AI internship certificate"
            fill
            style={{ objectFit: 'contain', objectPosition: 'center' }}
            sizes="(max-width: 768px) 100vw, 90vw"
            priority
          />
        </div>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────
export default function InternshipSection() {
  const reduced    = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef    = useRef<HTMLDivElement>(null);
  const laserRef   = useRef<HTMLDivElement>(null);

  // Per-character span refs — white chars first, then crimson
  const whiteRefs   = useRef<(HTMLSpanElement | null)[]>([]);
  const crimsonRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const tlRef       = useRef<gsap.core.Timeline | null>(null);
  const cycleRef    = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openModal  = useCallback(() => setModalOpen(true),  []);
  const closeModal = useCallback(() => setModalOpen(false), []);

  // ── Laser-etching animation ─────────────────────────────────────────────
  const runLaserCycle = useCallback(() => {
    const laser     = laserRef.current;
    const allChars  = [...whiteRefs.current, ...crimsonRefs.current].filter(Boolean) as HTMLSpanElement[];
    if (!laser || allChars.length === 0) return;

    if (tlRef.current) { tlRef.current.kill(); }
    if (cycleRef.current) clearTimeout(cycleRef.current);

    // Reset
    gsap.set(allChars, { opacity: 0, textShadow: 'none' });
    gsap.set(laser,    { left: '0%', opacity: 1 });

    const totalChars   = ALL_TEXT.length;
    const perChar      = 0.07;                   // seconds per character
    const totalDur     = totalChars * perChar;   // ~0.77 s sweep

    const tl = gsap.timeline();
    tlRef.current = tl;

    // Laser sweeps left → right in sync with the char stagger
    tl.to(laser, { left: '100%', duration: totalDur, ease: 'none' }, 0);

    // Characters illuminate progressively
    tl.to(allChars, {
      opacity:    1,
      textShadow: '0 0 12px #DC143C, 0 0 24px rgba(220,20,60,0.5)',
      duration:   perChar,
      ease:       'none',
      stagger:    perChar,
    }, 0);

    // After full reveal, fade the glow to normal (hold first)
    tl.to(allChars, {
      textShadow: 'none',
      duration:   0.6,
      ease:       'power2.out',
      delay:      0.4,
    });

    // Fade out the laser bar quickly
    tl.to(laser, { opacity: 0, duration: 0.15, ease: 'none' }, `-=${0.6}`);

    // Schedule next cycle so full period ≈ 6 s
    tl.call(() => {
      cycleRef.current = setTimeout(runLaserCycle, 4800);
    });
  }, []);

  // ── IntersectionObserver: start animation when in viewport ──────────────
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    // Scroll entrance for the card
    const card = cardRef.current;
    if (card) {
      card.style.opacity  = '0';
      card.style.transform = 'translateY(32px)';
    }

    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Card entrance
            if (card) {
              card.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
              card.style.opacity    = '1';
              card.style.transform  = 'translateY(0)';
            }

            // Start laser animation
            if (!reduced) {
              // Small delay so the card entrance finishes first
              setTimeout(runLaserCycle, 400);
            }
          } else {
            // Stop animation when section leaves viewport
            if (tlRef.current)   { tlRef.current.kill(); }
            if (cycleRef.current) clearTimeout(cycleRef.current);
          }
        }
      },
      { threshold: 0.1 },
    );

    obs.observe(section);

    return () => {
      obs.disconnect();
      if (tlRef.current)   { tlRef.current.kill(); }
      if (cycleRef.current) clearTimeout(cycleRef.current);
    };
  }, [reduced, runLaserCycle]);

  // If reduced motion: show everything statically
  useEffect(() => {
    if (!reduced) return;
    const allChars = [...whiteRefs.current, ...crimsonRefs.current].filter(Boolean) as HTMLSpanElement[];
    gsap.set(allChars, { opacity: 1, textShadow: 'none' });
    if (laserRef.current) gsap.set(laserRef.current, { opacity: 0 });
  }, [reduced]);

  return (
    <section
      id="internship"
      ref={sectionRef}
      className="intern-section"
    >
      <div className="intern-inner">

        {/* ── Heading block ── */}
        <div className="cert-heading-block" suppressHydrationWarning>
          {/* Laser bar */}
          <div className="intern-heading-relative">
            <div
              ref={laserRef}
              className="intern-laser-line"
              aria-hidden="true"
            />

            <h2
              className="cert-heading"
              aria-label="Internship"
              suppressHydrationWarning
            >
              {/* WHITE chars: INTERN */}
              {WHITE_CHARS.map((ch, i) => (
                <span
                  key={`w${i}`}
                  ref={el => { whiteRefs.current[i] = el; }}
                  className="cert-heading-white intern-char"
                  style={{ opacity: reduced ? 1 : 0 }}
                  suppressHydrationWarning
                >
                  {ch}
                </span>
              ))}
              {/* CRIMSON chars: SHIP */}
              {CRIMSON_CHARS.map((ch, i) => (
                <span
                  key={`c${i}`}
                  ref={el => { crimsonRefs.current[i] = el; }}
                  className="cert-heading-crimson intern-char"
                  style={{ opacity: reduced ? 1 : 0 }}
                  suppressHydrationWarning
                >
                  {ch}
                </span>
              ))}
            </h2>
          </div>

          {/* Divider */}
          <div className="cert-divider-row" aria-hidden="true">
            <div className="cert-divider-line" />
            <div className="cert-divider-diamond" />
            <div className="cert-divider-line" />
          </div>
        </div>

        {/* ── Card ── */}
        <div ref={cardRef} className="intern-card-wrapper">
          <BorderGlow
            glowColor="350 85 60"
            glowRadius={60}
            glowIntensity={1.5}
            coneSpread={35}
            edgeSensitivity={50}
            borderRadius={28}
            fillOpacity={0.6}
            animated={false}
            colors={['#DC143C', '#A30D25', '#FF334F']}
          >
            <div className="intern-card">

              {/* ── Left column: internship info ── */}
              <div className="intern-info-col">
                {/* Label */}
                <p className="intern-label">INTERNSHIP TRAINING</p>

                {/* Title */}
                <h3 className="intern-title">Cloud Computing with AWS</h3>

                {/* Organisation */}
                <p className="intern-org">
                  Techno Billion AI — Center for Excellence &amp; Empowerment
                </p>

                {/* Description */}
                <p className="intern-desc">
                  Completed a six-month Industrial Training Program in Cloud Computing with AWS
                  at Techno Billion AI – Center for Excellence &amp; Empowerment. The training
                  provided an opportunity to explore cloud computing concepts, understand
                  AWS-based cloud environments, and develop foundational knowledge of cloud
                  technologies through structured learning and practical exposure.
                </p>

                {/* Detail rows */}
                <dl className="intern-details">
                  {DETAILS.map(({ label, value }) => (
                    <div key={label} className="intern-detail-row">
                      <dt className="intern-detail-label">{label}</dt>
                      <dd className="intern-detail-value">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* ── Right column: certificate image ── */}
              <div className="intern-cert-col">
                <button
                  type="button"
                  className="intern-cert-btn"
                  onClick={openModal}
                  aria-label="View full certificate — Cloud Computing with AWS, Techno Billion AI"
                >
                  <div className="intern-cert-img-wrap">
                    <Image
                      src="/images/internships/techno-billion-ai-aws-certificate.png"
                      alt="Cloud Computing with AWS internship certificate from Techno Billion AI"
                      fill
                      style={{ objectFit: 'contain', objectPosition: 'center' }}
                      sizes="(max-width: 767px) 92vw, 42vw"
                      priority
                    />
                  </div>
                  <span className="intern-cert-hint">Click to view full certificate</span>
                </button>
              </div>

            </div>
          </BorderGlow>
        </div>

      </div>

      {/* Full-screen modal */}
      {modalOpen && <CertModal onClose={closeModal} />}
    </section>
  );
}
