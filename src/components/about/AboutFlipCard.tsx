'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';

// ─── Floating panel animation ─────────────────────────────────────────────────
// CSS keyframes are defined via a <style> tag injected once.
const FLOAT_KEYFRAMES = `
@keyframes afc-float {
  0%, 100% { transform: translateY(0px); }
  50%       { transform: translateY(-6px); }
}
`;

// ─── Back-face content blocks ─────────────────────────────────────────────────
const BLOCKS = [
  {
    num: '01',
    label: 'MY JOURNEY',
    text: "I'm a BCA student based in Kolkata, passionate about software engineering and exploring how technology can solve real-world problems. My interests include backend development, databases, cloud computing and artificial intelligence.",
  },
  {
    num: '02',
    label: 'WHAT DRIVES ME',
    text: "I'm interested in Full Stack Development, databases, backend technologies, cloud computing and artificial intelligence. I enjoy building practical applications and exploring new technologies.",
  },
  {
    num: '03',
    label: 'BEYOND TECHNOLOGY',
    text: "Beyond programming, I enjoy football, exploring emerging technologies, participating in hackathons and contributing to open-source projects. I believe learning goes beyond textbooks, which is why I enjoy experimenting with new tools, working on practical challenges and collaborating on innovative ideas. I'm always curious about how things work and how technology can be used to create meaningful solutions. My goal is to keep learning, building and pushing my technical boundaries with every new experience.",
  },
];

// Bottom details — rendered as `BCA STUDENT · 2023–2027 · KOLKATA, INDIA`.
const DETAILS = ['BCA STUDENT', '2023–2027', 'KOLKATA, INDIA'];

// Total length of one reveal cycle, including the hold between cycles.
const REVEAL_CYCLE_SECONDS = 5;
// The card flip transition takes 0.7s — start the reveal once it completes.
const FLIP_DURATION_SECONDS = 0.7;

export default function AboutFlipCard() {
  const reduced = useReducedMotion();

  // ── Flip state ─────────────────────────────────────────────────────────────
  const [flipped, setFlipped] = useState(false);
  // Mobile detection (hover: none means touch-primary device)
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: none)');
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // ── Scroll entrance ────────────────────────────────────────────────────────
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    if (reduced) { setEntered(true); return; }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setEntered(true);
          obs.disconnect();
        }
      },
      { threshold: 0.15 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  // ── Back-face reveal refs ──────────────────────────────────────────────────
  const headingRef = useRef<HTMLHeadingElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const colRefs = useRef<(HTMLDivElement | null)[]>([]);
  const midDividerRef = useRef<HTMLDivElement>(null);
  const thirdRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLDivElement>(null);
  const revealTlRef = useRef<gsap.core.Timeline | null>(null);

  // ── Back-face reveal — fresh 5s repeating cycle while the card is open ────
  // The flip state is the single source of truth: opening builds one repeating
  // GSAP timeline, closing kills it immediately and resets the hidden state.
  useEffect(() => {
    // Shared teardown — kills the repeating loop and any stray tweens.
    const killReveal = () => {
      revealTlRef.current?.kill();
      revealTlRef.current = null;
    };

    if (reduced) {
      killReveal();
      // Static content — clear any residual GSAP props.
      const all = [
        headingRef.current, dividerRef.current,
        ...(colRefs.current.filter(Boolean) as HTMLElement[]),
        midDividerRef.current, thirdRef.current, detailsRef.current,
      ].filter(Boolean) as HTMLElement[];
      if (all.length) gsap.set(all, { clearProps: 'all' });
      return killReveal;
    }

    if (!flipped) {
      killReveal();
      // Reset to hidden so next open starts from clean state.
      const setHidden = () => {
        if (headingRef.current)
          gsap.set(headingRef.current, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
        if (dividerRef.current)
          gsap.set(dividerRef.current, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
        const fades = [
          ...(colRefs.current.filter(Boolean) as HTMLElement[]),
          midDividerRef.current, thirdRef.current, detailsRef.current,
        ].filter(Boolean) as HTMLElement[];
        fades.forEach(el => gsap.set(el, { opacity: 0, y: 18, clearProps: 'scaleX,clipPath' }));
      };
      setHidden();
      return killReveal;
    }

    // Card is open — defer one rAF so React has painted the back-face DOM
    // and all refs are populated before we read them.
    let rafId: number;
    rafId = requestAnimationFrame(() => {
      // Re-read refs inside rAF — guaranteed non-null if back face is mounted.
      const heading    = headingRef.current;
      const divider    = dividerRef.current;
      const colA       = colRefs.current[0] ?? null;
      const colB       = colRefs.current[1] ?? null;
      const midDivider = midDividerRef.current;
      const third      = thirdRef.current;
      const details    = detailsRef.current;

      // Abort silently in dev double-invoke if refs still not ready.
      if (!heading) return;

      const fadeTargets = [colA, colB, midDivider, third, details].filter(Boolean) as HTMLElement[];

      const tl = gsap.timeline({
        delay: FLIP_DURATION_SECONDS,
        repeat: -1,
      });

      // 1 — heading mask wipe (left → right) + subtle fade
      // heading is display:block so clip-path works in all browsers.
      // Pause the CSS shimmer during the wipe, resume after reveal.
      const whiteSpan = heading.querySelector<HTMLElement>('.about-heading-white');
      tl.fromTo(
        heading,
        { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' },
        {
          opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.8, ease: 'power3.out',
          onStart: () => { if (whiteSpan) whiteSpan.style.animationPlayState = 'paused'; },
          onComplete: () => { if (whiteSpan) whiteSpan.style.animationPlayState = 'running'; },
        },
        0
      );

      // 2 — divider + centre diamond reveal
      if (divider) {
        tl.fromTo(
          divider,
          { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' },
          { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', duration: 0.4, ease: 'power2.out' },
          0.9
        );
      }
      // 3 — MY JOURNEY + WHAT DRIVES ME, staggered
      if (colA) {
        tl.fromTo(colA, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 1.4);
      }
      if (colB) {
        tl.fromTo(colB, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out' }, 1.6);
      }
      // 4 — subtle mid-divider, then BEYOND TECHNOLOGY
      if (midDivider) {
        tl.fromTo(
          midDivider,
          { opacity: 0, scaleX: 0 },
          { opacity: 1, scaleX: 1, transformOrigin: 'left center', duration: 0.4, ease: 'power2.out' },
          2.2
        );
      }
      if (third) {
        tl.fromTo(third, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 2.35);
      }
      // 5 — bottom details, subtle final reveal
      if (details) {
        tl.fromTo(details, { opacity: 0 }, { opacity: 1, duration: 0.4, ease: 'power2.out' }, 2.9);
      }

      // Pad the hold so total cycle = exactly 5s.
      // tl.duration() is accurate here — all tweens have been added.
      tl.repeatDelay(Math.max(0, REVEAL_CYCLE_SECONDS - tl.duration()));

      revealTlRef.current = tl;

      // Also reset shimmer pause state on each repeat start.
      tl.eventCallback('onRepeat', () => {
        if (whiteSpan) whiteSpan.style.animationPlayState = 'paused';
      });
    });

    return () => {
      cancelAnimationFrame(rafId);
      killReveal();
      // Reset hidden state for clean next open.
      if (headingRef.current)
        gsap.set(headingRef.current, { opacity: 0, clipPath: 'inset(0% 100% 0% 0%)' });
    };
  }, [flipped, reduced]);

  // ── Interaction handlers ───────────────────────────────────────────────────
  const handleMouseEnter = useCallback(() => {
    if (!isMobile) setFlipped(true);
  }, [isMobile]);

  const handleMouseLeave = useCallback(() => {
    if (!isMobile) setFlipped(false);
  }, [isMobile]);

  const handleClick = useCallback(() => {
    if (isMobile) setFlipped((f) => !f);
  }, [isMobile]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setFlipped((f) => !f);
    }
  }, []);

  // ── 3D transform values ────────────────────────────────────────────────────
  const cardInnerStyle: React.CSSProperties = reduced
    ? {}
    : {
        transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
        transition: 'transform 0.7s cubic-bezier(0.4, 0.2, 0.2, 1)',
      };

  // Reduced-motion: use opacity toggling instead of rotation
  const frontOpacity = reduced ? (flipped ? 0 : 1) : 1;
  const backOpacity  = reduced ? (flipped ? 1 : 0) : 1;
  const frontPointer: React.CSSProperties['pointerEvents'] = reduced
    ? (flipped ? 'none' : 'auto')
    : 'auto';
  const backPointer: React.CSSProperties['pointerEvents'] = reduced
    ? (flipped ? 'auto' : 'none')
    : 'auto';

  // ── Back-face block renderer (label + paragraph) ────────────────────────────
  const renderBlock = (
    block: (typeof BLOCKS)[number],
    ref?: (el: HTMLDivElement | null) => void
  ) => (
    <div ref={ref}>
      {/* Block label — small uppercase crimson */}
      <p
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 'clamp(0.52rem, 0.75vw, 0.62rem)',
          color: '#e63946',
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          fontWeight: 600,
          margin: '0 0 clamp(4px,0.6vw,7px) 0',
        }}
      >
        {block.num} — {block.label}
      </p>
      {/* Block text */}
      <p
        style={{
          fontFamily: 'var(--font-body)',
          fontSize: 'clamp(0.875rem, 1.2vw, 1rem)',
          lineHeight: 1.65,
          color: 'var(--text-muted, #888)',
          margin: 0,
        }}
      >
        {block.text}
      </p>
    </div>
  );

  return (
    <>
      {/* Inject float keyframes once */}
      <style>{FLOAT_KEYFRAMES}</style>

      {/* ── Scroll entrance wrapper ── */}
      <div
        ref={wrapperRef}
        style={{
          opacity: entered ? 1 : 0,
          transform: entered ? 'translateY(0)' : 'translateY(40px)',
          transition: reduced
            ? 'none'
            : 'opacity 0.7s ease, transform 0.7s cubic-bezier(0.4,0,0.2,1)',
        }}
        className="w-full"
      >
        {/* ── Perspective wrapper ── */}
        <div
          style={{ perspective: '1200px' }}
          className="w-full"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {/* ── Card (focusable) ── */}
          <div
            role="button"
            tabIndex={0}
            aria-label={flipped ? 'Flip card back to photo' : 'Flip card to read about Harshit Shaw'}
            aria-pressed={flipped}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            className="relative w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-2 rounded-[clamp(20px,2vw,28px)]"
            style={{
              aspectRatio: '1448 / 1086',
              cursor: isMobile ? 'pointer' : 'default',
            }}
          >
            {/* ── Card inner (flip axis) ── */}
            <div
              className="relative w-full h-full"
              style={{
                transformStyle: 'preserve-3d',
                ...cardInnerStyle,
              }}
            >
              {/* ════════════════════ FRONT FACE ════════════════════ */}
              <div
                aria-hidden={flipped}
                className="absolute inset-0 rounded-[clamp(20px,2vw,28px)] overflow-hidden"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  opacity: frontOpacity,
                  pointerEvents: frontPointer,
                  transition: reduced ? 'opacity 0.3s ease' : undefined,
                  border: '1px solid rgba(230,57,70,0.4)',
                  boxShadow:
                    '0 8px 40px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3), 0 0 0 1px rgba(220,57,70,0.12)',
                }}
              >
                {/* Image bed — black fill so `contain` letterboxing reads as
                    part of the card instead of cropping the portrait. */}
                <div
                  className="relative w-full h-full"
                  style={{ background: '#000' }}
                >
                  <Image
                    src="/images/about/harshit-shaw-about.png"
                    alt="Harshit Shaw — professional photo"
                    fill
                    className="object-contain"
                    style={{ objectPosition: 'center center' }}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 100vw, 1200px"
                    priority
                  />
                  {/* Dark gradient at bottom for panel legibility */}
                  <div
                    className="absolute inset-0"
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.3) 35%, transparent 60%)',
                      pointerEvents: 'none',
                    }}
                  />

                  {/* ── Floating info panel ── */}
                  <div
                    aria-label="Profile status panel"
                    style={{
                      position: 'absolute',
                      bottom: 'clamp(16px, 3vw, 32px)',
                      left: 'clamp(16px, 3vw, 32px)',
                      animation: reduced ? 'none' : 'afc-float 3s ease-in-out infinite',
                      pointerEvents: 'none',
                      zIndex: 10,
                      userSelect: 'none',
                    }}
                  >
                    <div
                      style={{
                        background: 'rgba(0,0,0,0.82)',
                        borderTop: '3px solid #e63946',
                        borderRadius: '6px',
                        padding: 'clamp(10px,1.5vw,16px) clamp(12px,2vw,20px)',
                        backdropFilter: 'blur(8px)',
                        WebkitBackdropFilter: 'blur(8px)',
                        boxShadow:
                          '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(230,57,70,0.2)',
                        minWidth: 'clamp(180px, 22vw, 240px)',
                      }}
                    >
                      {/* Header row */}
                      <p
                        style={{
                          fontFamily: 'var(--font-mono)',
                          fontSize: 'clamp(0.5rem, 0.8vw, 0.6rem)',
                          letterSpacing: '0.22em',
                          textTransform: 'uppercase',
                          color: '#e63946',
                          margin: '0 0 clamp(6px,1vw,10px) 0',
                        }}
                      >
                        PROFILE STATUS
                      </p>

                      {/* Rows */}
                      {[
                        { key: 'STATUS',    val: 'Open to Opportunities' },
                        { key: 'FOCUS',     val: 'Full Stack · Cloud · AI' },
                        { key: 'EDUCATION', val: 'BCA · 2023–2027' },
                        { key: 'LOCATION',  val: 'Kolkata, India' },
                      ].map(({ key, val }) => (
                        <div
                          key={key}
                          style={{
                            display: 'flex',
                            gap: 'clamp(6px, 1vw, 10px)',
                            alignItems: 'baseline',
                            marginBottom: 'clamp(2px, 0.4vw, 4px)',
                          }}
                        >
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'clamp(0.42rem, 0.65vw, 0.52rem)',
                              letterSpacing: '0.14em',
                              textTransform: 'uppercase',
                              color: '#888',
                              minWidth: 'clamp(48px,6vw,64px)',
                              flexShrink: 0,
                            }}
                          >
                            {key}
                          </span>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'clamp(0.52rem, 0.72vw, 0.6rem)',
                              color: '#f0f0f0',
                              letterSpacing: '0.03em',
                            }}
                          >
                            {val}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* ════════════════════ BACK FACE ════════════════════ */}
              <div
                aria-hidden={!flipped}
                className="absolute inset-0 rounded-[clamp(20px,2vw,28px)] overflow-hidden flex flex-col"
                style={{
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                  transform: reduced ? undefined : 'rotateY(180deg)',
                  opacity: backOpacity,
                  pointerEvents: backPointer,
                  transition: reduced ? 'opacity 0.3s ease' : undefined,
                  background: 'var(--surface, #0f0f0f)',
                  border: '1px solid rgba(230,57,70,0.4)',
                  boxShadow:
                    '0 8px 40px rgba(0,0,0,0.5), 0 2px 8px rgba(0,0,0,0.3), 0 0 0 1px rgba(220,57,70,0.12)',
                }}
              >
                {/* Top crimson accent bar */}
                <div
                  aria-hidden="true"
                  style={{
                    height: '3px',
                    background:
                      'linear-gradient(90deg, #e63946 0%, rgba(230,57,70,0.3) 100%)',
                    flexShrink: 0,
                  }}
                />

                {/* Back content */}
                <div
                  className="flex flex-col h-full"
                  style={{
                    padding: 'clamp(20px,3vw,40px) clamp(20px,4vw,48px)',
                    gap: 'clamp(14px,2vw,22px)',
                    overflowY: 'auto',
                  }}
                >
                  {/* ── Centred heading + divider/diamond ── */}
                  <div style={{ textAlign: 'center' }}>
                    <h2 ref={headingRef} className="about-back-heading" aria-label="About Me">
                      <span className="about-heading-white">ABOUT&nbsp;</span>
                      <span className="about-heading-crimson">ME</span>
                    </h2>
                    <div
                      ref={dividerRef}
                      className="about-divider-row"
                      aria-hidden="true"
                    >
                      <div className="about-divider-line" />
                      <div className="about-divider-diamond" />
                      <div className="about-divider-line" />
                    </div>
                  </div>

                  {/* ── Row 1 — two side-by-side columns ── */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns:
                        'repeat(auto-fit, minmax(min(100%, 260px), 1fr))',
                      columnGap: 'clamp(16px,3vw,36px)',
                      rowGap: 'clamp(14px,2vw,20px)',
                    }}
                  >
                    {BLOCKS.slice(0, 2).map((block, i) => (
                      <div key={block.num} style={{ gridColumn: 'span 1' }}>
                        {renderBlock(block, (el) => {
                          colRefs.current[i] = el;
                        })}
                      </div>
                    ))}
                  </div>

                  {/* ── Subtle divider between rows ── */}
                  <div
                    ref={midDividerRef}
                    aria-hidden="true"
                    style={{
                      height: '1px',
                      background:
                        'linear-gradient(90deg, rgba(230,57,70,0.4), rgba(230,57,70,0.12), rgba(230,57,70,0.4))',
                    }}
                  />

                  {/* ── Row 2 — full-width block ── */}
                  {renderBlock(BLOCKS[2], (el) => {
                    thirdRef.current = el;
                  })}

                  {/* ── Bottom details ── */}
                  <div
                    ref={detailsRef}
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 'clamp(4px,0.6vw,8px) clamp(10px,1.5vw,16px)',
                      alignItems: 'center',
                      paddingTop: 'clamp(8px,1vw,14px)',
                      borderTop: '1px solid rgba(0,0,0,0.08)',
                      marginTop: 'auto',
                    }}
                  >
                    {DETAILS.map((item, i) => (
                      <span key={item} style={{ display: 'inline-flex', alignItems: 'center', gap: 'inherit' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: 'clamp(0.5rem, 0.7vw, 0.6rem)',
                            letterSpacing: '0.14em',
                            textTransform: 'uppercase',
                            color: 'var(--text-muted, #666)',
                          }}
                        >
                          {item}
                        </span>
                        {i < DETAILS.length - 1 && (
                          <span
                            aria-hidden="true"
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontSize: 'clamp(0.5rem, 0.7vw, 0.6rem)',
                              color: '#e63946',
                            }}
                          >
                            ·
                          </span>
                        )}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile tap hint */}
        {isMobile && !flipped && (
          <p
            aria-hidden="true"
            style={{
              textAlign: 'center',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.6rem',
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
              color: 'var(--text-muted)',
              marginTop: '10px',
              opacity: 0.6,
            }}
          >
            TAP TO FLIP
          </p>
        )}
      </div>
    </>
  );
}
