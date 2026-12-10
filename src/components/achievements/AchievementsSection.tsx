'use client';

/**
 * AchievementsSection — Cinematic Hackathon Positions
 *
 * Heading animation:
 *   GSAP timeline repeating every ~7 s.
 *   "HACKATHON" slides in from LEFT → RIGHT (starts at x: -120, ends at x: 0).
 *   "POSITIONS" slides in from RIGHT → LEFT (starts at x: 120, ends at x: 0).
 *   Both animate simultaneously to their natural positions.
 *
 * Card layout:
 *   Cards follow normal document flow with a clear 32px gap between them.
 *   The heading keeps its seven-second GSAP entrance cycle.
 *
 * GSAP (already installed) powers the heading animation; no new packages are used.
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
  const cardRefs     = useRef<(HTMLDivElement | null)[]>([]);
  // Timeline ref for cleanup
  const headingTlRef = useRef<gsap.core.Timeline | null>(null);

  // ── Heading animation ──────────────────────────────────────────────────────
  useEffect(() => {
    if (reduced) return;
    const hack = hackRef.current;
    const pos  = posRef.current;
    if (!hack || !pos) return;

    const timeline = gsap.timeline({ repeat: -1 });
    headingTlRef.current = timeline;
    timeline
      .fromTo(
        [hack, pos],
        { x: (i) => (i === 0 ? -100 : 100), opacity: 0 },
        { x: 0, opacity: 1, duration: 0.72, ease: 'power3.out', stagger: 0 },
      )
      .to([hack, pos], { opacity: 1, duration: 5.78, ease: 'none' })
      .to(
        [hack, pos],
        {
          x: (i) => (i === 0 ? -60 : 60),
          opacity: 0,
          duration: 0.5,
          ease: 'power2.in',
        },
      );

    return () => {
      timeline.kill();
      headingTlRef.current = null;
      gsap.killTweensOf([hack, pos]);
    };
  }, [reduced]);

  // Keep the original scroll-linked card transition while cards remain in normal
  // document flow with their existing 32px gap.
  useEffect(() => {
    if (reduced) return;

    const triggers: ScrollTrigger[] = [];

    CARDS.forEach((_, i) => {
      const inner = cardRefs.current[i]?.querySelector<HTMLElement>('.hack-card-inner');
      const nextLane = cardRefs.current[i + 1];
      if (!inner || !nextLane) return;

      triggers.push(ScrollTrigger.create({
        trigger: nextLane,
        start: 'top 82%',
        end: 'top 14%',
        scrub: 0.6,
        onUpdate: (self) => {
          const progress = self.progress;
          gsap.set(inner, {
            scale: 1 - progress * 0.04,
            opacity: 1 - progress * 0.22,
            y: -progress * 18,
            filter: `blur(${progress * 0.8}px)`,
          });
        },
        onLeaveBack: () => gsap.set(inner, { scale: 1, opacity: 1, y: 0, filter: 'blur(0px)' }),
      }));
    });

    return () => triggers.forEach((trigger) => trigger.kill());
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
        {/* Crimson divider with a centered diamond, matching Achievements */}
        <div className="hack-heading-line" aria-hidden="true">
          <span className="hack-heading-diamond" />
        </div>
      </div>

      {/* ── Cards with clear separation ── */}
      <div className="hack-lanes">
        {CARDS.map((card, i) => (
          <div
            key={card.id}
            ref={el => { cardRefs.current[i] = el; }}
            className="hack-lane"
          >
            {/* Card */}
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
                    sizes="(max-width: 768px) calc(100vw - 2rem), 90vw"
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
