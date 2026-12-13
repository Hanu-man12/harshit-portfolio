'use client';

/**
 * Projects page — /projects
 *
 * Heading:  Repeating mask-reveal + fade-up cycle every ~5-6 s.
 * Divider:  Achievements-style thin line + glowing diamond below heading.
 * Cards:    Bidirectional GSAP ScrollTrigger — slide up on scroll down,
 *           slide back down on scroll up (scrub + toggleActions).
 * Hover:    Crimson glow + lift via CSS.
 * Images:   .png assets from public/images/projects/.
 *
 * All classes prefixed `proj-` — zero bleed into other pages.
 */

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import TiltCard from '@/components/ui/TiltCard';
import ProjectCard from '@/components/projects/ProjectCard';
import { projects } from '@/data/projects';
import { useReducedMotion } from '@/lib/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function ProjectsPage() {
  const visible    = projects.filter(p => p.visible);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const cardsRef   = useRef<(HTMLDivElement | null)[]>([]);
  const reduced    = useReducedMotion();

  // ── Heading: repeating ~5-6 s mask-reveal cycle ───────────────────────────
  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });
      return;
    }

    let nextCall: gsap.core.Tween | null = null;

    function runCycle() {
      if (!el) return;
      // Instant reset to hidden state
      gsap.set(el, { opacity: 0, y: 36, clipPath: 'inset(100% 0% 0% 0%)' });

      const tl = gsap.timeline({
        onComplete: () => {
          // gap before next cycle: total ≈ 1.0 + 2.8 + 0.5 + 1.7 ≈ 6 s
          nextCall = gsap.delayedCall(1.7, runCycle) as unknown as gsap.core.Tween;
        },
      });

      tl
        // Mask-reveal + fade-up
        .to(el, {
          opacity: 1, y: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 1.0, ease: 'power3.out',
        })
        // Hold + shimmer pulse
        .to(el, {
          filter: 'brightness(1.16) drop-shadow(0 0 20px rgba(220,57,70,0.42))',
          duration: 0.3, ease: 'power2.in', delay: 1.4,
        })
        .to(el, {
          filter: 'brightness(1) drop-shadow(0 0 0px transparent)',
          duration: 0.5, ease: 'power2.out',
        })
        // Fade out upward
        .to(el, {
          opacity: 0, y: -24,
          clipPath: 'inset(0% 0% 100% 0%)',
          duration: 0.5, ease: 'power2.in', delay: 0.3,
        });
    }

    const init = gsap.delayedCall(0.2, runCycle) as unknown as gsap.core.Tween;

    return () => {
      init.kill();
      nextCall?.kill();
      gsap.killTweensOf(el);
    };
  }, [reduced]);

  // ── Cards: bidirectional scroll-driven reveal ─────────────────────────────
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];

    if (reduced) {
      cardsRef.current.forEach(el => {
        if (el) gsap.set(el, { opacity: 1, y: 0 });
      });
      return;
    }

    cardsRef.current.forEach((el) => {
      if (!el) return;

      // Initial hidden state set client-side
      gsap.set(el, { opacity: 0, y: 55 });

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 90%',
        end: 'top 30%',
        // 'play reverse play reverse' — plays forward on enter, reverses on leave-back
        toggleActions: 'play reverse play reverse',
        onEnter: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.65, ease: 'power3.out' }),
        onLeave: () => { /* fully visible — no action needed */ },
        onEnterBack: () => gsap.to(el, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }),
        onLeaveBack: () => gsap.to(el, { opacity: 0, y: 55, duration: 0.45, ease: 'power2.in' }),
      });

      triggers.push(st);
    });

    return () => triggers.forEach(t => t.kill());
  }, [reduced]);

  return (
    <main id="main-content" className="proj-page">
      <div className="proj-inner">

        {/* ── Heading ── */}
        <h1
          ref={headingRef}
          className="proj-heading"
          aria-label="All Projects"
          suppressHydrationWarning
        >
          <span className="cert-heading-white">ALL&nbsp;</span>
          <span className="cert-heading-crimson">PROJECTS</span>
        </h1>

        {/* ── Achievements-style divider + diamond ── */}
        <div className="proj-divider-row" aria-hidden="true">
          <div className="cert-divider-line" />
          <div className="cert-divider-diamond" />
          <div className="cert-divider-line" />
        </div>

        {/* ── Cards ── */}
        <div className="proj-cards">
          {visible.map((project, i) => (
            <div
              key={project.slug}
              ref={el => { cardsRef.current[i] = el; }}
              className="proj-card-wrap"
            >
              <TiltCard>
                <ProjectCard project={project} />
              </TiltCard>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
