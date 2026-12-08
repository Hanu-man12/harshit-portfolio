'use client';

/**
 * AchievementsSection — Cinematic Hackathon Positions
 *
 * Heading animation:
 *   GSAP timeline repeating every ~5 s.
 *   "HACKATHON" slides in from LEFT → RIGHT (starts at x: -120, ends at x: 0).
 *   "POSITIONS" slides in from RIGHT → LEFT (starts at x: 120, ends at x: 0).
 *   Both animate simultaneously to their natural positions.
 *
 * Scroll-driven stacked cards:
 *   Each card occupies a "scroll lane" of 100vh via a tall wrapper.
 *   Inside each lane, the card is position:sticky so it pins while the lane
 *   scrolls past. GSAP ScrollTrigger scrubs opacity + translateY + scale on
 *   the outgoing card as the next lane's scroll range begins.
 *   This produces the cinematic layered-depth effect without scroll hijacking.
 *   Mobile: same mechanic, card dimensions adapt, no horizontal overflow.
 *
 * Libraries used:
 *   - GSAP (already installed ^3.15.1) + ScrollTrigger (bundled in GSAP package)
 *   - No new packages installed.
 */

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/lib/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

// ─── Data ─────────────────────────────────────────────────────────────────────

interface HackathonCard {
  id: string;
  title: string;
  badge?: string;
  description: string;
  image: string;
  tag: string;
}

const CARDS: HackathonCard[] = [
  {
    id: 'aws-aideas',
    title: 'AWS AIdeas Hackathon — Finalist',
    badge: '6th Position in Voting',
    description:
      'Developed Aether Health, an AI-powered healthcare platform featuring VitalScan, HydroGuard, ClearScript, TrueMeds and LifeLoop. The platform integrates AWS services to deliver innovative healthcare solutions.',
    image: '/images/achievements/hackathons/aws-aideas.png',
    tag: 'AWS · AI · Healthcare',
  },
  {
    id: 'aws-innovation-cup',
    title: 'AWS Innovation Cup — Finalist',
    description:
      'Built Fan Squad, a real-time football companion platform that transforms passive match viewing into an interactive multiplayer experience. It enables fans to participate in live match discussions, earn rewards, build their club identity, engage with club-focused communities and compete with other supporters in real time.',
    image: '/images/achievements/hackathons/aws-innovation-cup.png',
    tag: 'AWS · Real-Time · Sports Tech',
  },
  {
    id: 'isro-bharatiya-antariksh',
    title: 'Bharatiya Antariksh Hackathon 2026',
    description:
      'Participated in a national-level space innovation initiative presented by ISRO and Hack2Skill, exploring innovative approaches to real-world space challenges.',
    image: '/images/achievements/hackathons/isro-bharatiya-antariksh-2026.png',
    tag: 'ISRO · Space Tech · National',
  },
  {
    id: 'sih-2025',
    title: 'Smart India Hackathon 2025 — Semifinalist',
    badge: 'Semifinalist — 2025',
    description:
      'Developed Jal Arogya, a web-based solution focused on identifying water-scarcity-affected areas and highlighting regional water availability challenges through an accessible digital platform.',
    image: '/images/achievements/hackathons/sih-2025-jal-arogya.png',
    tag: 'SIH · Water Tech · GovTech',
  },
];

// ─── Component ────────────────────────────────────────────────────────────────

export default function AchievementsSection() {
  const reduced      = useReducedMotion();
  const sectionRef   = useRef<HTMLElement>(null);
  const hackRef      = useRef<HTMLSpanElement>(null);
  const posRef       = useRef<HTMLSpanElement>(null);
  const headingRef   = useRef<HTMLDivElement>(null);
  // One ref per card wrapper (the sticky container)
  const cardRefs     = useRef<(HTMLDivElement | null)[]>([]);
  // Timeline ref for cleanup
  const headingTlRef = useRef<gsap.core.Timeline | null>(null);

  // ── Heading animation ──────────────────────────────────────────────────────
  useEffect(() => {
    if (reduced) return;
    const hack = hackRef.current;
    const pos  = posRef.current;
    if (!hack || !pos) return;

    // Set initial hidden state
    gsap.set([hack, pos], { opacity: 0 });
    gsap.set(hack, { x: -100 });
    gsap.set(pos,  { x:  100 });

    function runEntrance() {
      const tl = gsap.timeline({
        onComplete: () => {
          // Schedule the next entrance after a pause
          gsap.delayedCall(3.2, runEntrance);
        },
      });
      headingTlRef.current = tl;

      tl.to([hack, pos], {
        x: 0,
        opacity: 1,
        duration: 0.72,
        ease: 'power3.out',
        stagger: 0,
      })
      // Hold visible for ~2.4 s, then fade out gently
      .to([hack, pos], {
        opacity: 0.88,
        duration: 2.4,
        ease: 'none',
      })
      .to([hack, pos], {
        x: (i) => (i === 0 ? -60 : 60),
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
      })
      // Reset position for next cycle
      .set(hack, { x: -100 })
      .set(pos,  { x:  100 });
    }

    // Small delay so layout is settled before first run
    const initDelay = gsap.delayedCall(0.3, runEntrance);

    return () => {
      initDelay.kill();
      headingTlRef.current?.kill();
      gsap.killTweensOf([hack, pos]);
    };
  }, [reduced]);

  // ── Scroll-driven stacked cards ────────────────────────────────────────────
  useEffect(() => {
    if (reduced) return;

    const triggers: ScrollTrigger[] = [];

    CARDS.forEach((_, i) => {
      const cardEl = cardRefs.current[i];
      if (!cardEl) return;

      // The inner card div (first child of the sticky wrapper)
      const inner = cardEl.querySelector<HTMLElement>('.hack-card-inner');
      if (!inner) return;

      // Outgoing animation: as THIS card's scroll lane exits (next card entering),
      // shrink and fade it backwards.
      // We trigger on the NEXT lane's start so the transition feels simultaneous
      // with the next card's entrance.
      if (i < CARDS.length - 1) {
        const nextLane = cardRefs.current[i + 1];
        if (nextLane) {
          const st = ScrollTrigger.create({
            trigger: nextLane,
            start: 'top 85%',
            end: 'top 20%',
            scrub: 0.6,
            onUpdate: (self) => {
              const p = self.progress;
              gsap.set(inner, {
                scale:   1 - p * 0.06,
                opacity: 1 - p * 0.35,
                y:       -p * 28,
                filter:  `blur(${p * 1.5}px)`,
              });
            },
            onLeaveBack: () => {
              gsap.to(inner, { scale: 1, opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.3 });
            },
          });
          triggers.push(st);
        }
      }

      // Entrance animation: card slides up from below as its lane enters viewport
      const st2 = ScrollTrigger.create({
        trigger: cardEl,
        start: 'top 90%',
        end: 'top 30%',
        scrub: false,
        once: false,
        onEnter: () => {
          gsap.fromTo(inner,
            { y: 60, opacity: 0 },
            { y: 0,  opacity: 1, duration: 0.65, ease: 'power3.out' }
          );
        },
        onLeaveBack: () => {
          gsap.to(inner, { y: 60, opacity: 0, duration: 0.3 });
        },
      });
      triggers.push(st2);
    });

    return () => {
      triggers.forEach(t => t.kill());
    };
  }, [reduced]);

  return (
    <section
      id="achievements"
      ref={sectionRef}
      className="hack-section"
      aria-label="Hackathon Positions"
    >
      {/* ── Heading ── */}
      <div ref={headingRef} className="hack-heading-wrap">
        <h2 className="hack-heading" aria-label="Hackathon Positions">
          <span ref={hackRef} className="hack-word hack-word-left">HACKATHON</span>
          {' '}
          <span ref={posRef}  className="hack-word hack-word-right">POSITIONS</span>
        </h2>
        {/* Thin accent line under heading */}
        <div className="hack-heading-line" aria-hidden="true" />
      </div>

      {/* ── Stacked card lanes ── */}
      <div className="hack-lanes">
        {CARDS.map((card, i) => (
          <div
            key={card.id}
            ref={el => { cardRefs.current[i] = el; }}
            className="hack-lane"
          >
            {/* Sticky card — pins while the lane scrolls */}
            <div className="hack-card-sticky">
              <div className="hack-card-inner">
                {/* Card number */}
                <span className="hack-card-num" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>

                {/* Image */}
                <div className="hack-card-img-wrap">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    className="hack-card-img"
                    sizes="(max-width: 768px) 100vw, 56vw"
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                  {/* Gradient overlay for text legibility */}
                  <div className="hack-card-img-overlay" aria-hidden="true" />
                </div>

                {/* Content */}
                <div className="hack-card-content">
                  {card.badge && (
                    <span className="hack-card-badge">{card.badge}</span>
                  )}
                  <h3 className="hack-card-title">{card.title}</h3>
                  <p className="hack-card-desc">{card.description}</p>
                  <span className="hack-card-tag">{card.tag}</span>
                </div>

                {/* HUD corner brackets */}
                <span className="hack-corner hack-corner-tl" aria-hidden="true" />
                <span className="hack-corner hack-corner-tr" aria-hidden="true" />
                <span className="hack-corner hack-corner-bl" aria-hidden="true" />
                <span className="hack-corner hack-corner-br" aria-hidden="true" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
