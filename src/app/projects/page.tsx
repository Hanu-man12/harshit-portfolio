'use client';

/**
 * Projects page — /projects
 *
 * Changes from original:
 *  1. Back button removed.
 *  2. ALL PROJECTS heading uses the same silver/crimson two-span treatment
 *     as Achievements + Open Source (cert-heading-white / cert-heading-crimson).
 *     A GSAP mask-reveal + fade-up runs on mount, then a ~6–7 s shimmer cycle.
 *  3. Cards are full-width single-column horizontal rectangles.
 *     GSAP ScrollTrigger drives a staggered slide-up reveal (once).
 *  4. Hover: crimson glow + lift via proj-card CSS class.
 *
 * All new classes prefixed `proj-` — no bleed into other pages.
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
  const visible      = projects.filter(p => p.visible);
  const headingRef   = useRef<HTMLHeadingElement>(null);
  const cardsRef     = useRef<(HTMLDivElement | null)[]>([]);
  const reduced      = useReducedMotion();

  // ── Heading: mask-reveal fade-up, then shimmer cycle every ~6–7 s ─────────
  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { opacity: 1, y: 0, clipPath: 'inset(0% 0% 0% 0%)' });
      return;
    }

    // Set hidden start state client-side only (inside useEffect = no SSR mismatch)
    gsap.set(el, { opacity: 0, y: 36, clipPath: 'inset(100% 0% 0% 0%)' });

    let shimmerTimer: gsap.core.Tween | null = null;

    function scheduleShimmer() {
      shimmerTimer = gsap.delayedCall(5.5, () => {
        // Crimson-white shimmer: flash via filter brightness
        gsap.to(el, {
          filter: 'brightness(1.18) drop-shadow(0 0 22px rgba(220,57,70,0.45))',
          duration: 0.35,
          ease: 'power2.in',
          onComplete: () => {
            gsap.to(el, {
              filter: 'brightness(1) drop-shadow(0 0 0px transparent)',
              duration: 0.55,
              ease: 'power2.out',
              onComplete: scheduleShimmer,
            });
          },
        });
      }) as unknown as gsap.core.Tween;
    }

    // Mask-reveal: clip from 100%→0%, translate up, fade in
    gsap.to(el, {
      opacity: 1,
      y: 0,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.0,
      ease: 'power3.out',
      delay: 0.2,
      onComplete: scheduleShimmer,
    });

    return () => {
      shimmerTimer?.kill();
      gsap.killTweensOf(el);
    };
  }, [reduced]);

  // ── Cards: staggered scroll-triggered slide-up (once per card) ────────────
  useEffect(() => {
    const triggers: ScrollTrigger[] = [];
    if (reduced) {
      cardsRef.current.forEach(el => {
        if (el) gsap.set(el, { opacity: 1, y: 0 });
      });
      return;
    }

    cardsRef.current.forEach((el, i) => {
      if (!el) return;
      gsap.set(el, { opacity: 0, y: 50 });

      const st = ScrollTrigger.create({
        trigger: el,
        start: 'top 88%',
        once: true,
        onEnter: () => {
          gsap.to(el, {
            opacity: 1,
            y: 0,
            duration: 0.65,
            delay: i * 0.1,
            ease: 'power3.out',
          });
        },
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
