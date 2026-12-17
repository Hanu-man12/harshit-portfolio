'use client';
import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { motion } from 'motion/react';
import { skillGroups } from '@/data/skills';
import Marquee from '@/components/ui/Marquee';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { useReducedMotion } from '@/lib/useReducedMotion';

const allSkills = skillGroups.flatMap(g => g.skills);

// ─── Ring data ───────────────────────────────────────────────────────────────
const rings = [
  {
    id: 1,
    diameter: 'clamp(160px, 25vw, 220px)',
    duration: '20s',
    direction: 'cw' as const,
    skills: [
      { name: 'C',      file: 'c.svg' },
      { name: 'C++',    file: 'cplusplus.svg' },
      { name: 'Java',   file: 'java.svg' },
      { name: 'Python', file: 'python.svg' },
      { name: 'PHP',    file: 'php.svg' },
      { name: 'SQL',    file: 'sql.svg' },
    ],
  },
  {
    id: 2,
    diameter: 'clamp(260px, 38vw, 360px)',
    duration: '30s',
    direction: 'ccw' as const,
    skills: [
      { name: 'PostgreSQL',          file: 'postgresql.svg' },
      { name: 'MySQL',               file: 'mysql.svg' },
      { name: 'Oracle DB',           file: 'oracle.svg' },
      { name: 'MS SQL Server',       file: 'microsoftsqlserver.svg' },
      { name: 'DSA',                 file: 'dsa.svg' },
      { name: 'OOP',                 file: 'oop.svg' },
      { name: 'DBMS',                file: 'dbms.svg' },
      { name: 'Operating Systems',   file: 'os.svg' },
    ],
  },
  {
    id: 3,
    diameter: 'clamp(360px, 51vw, 500px)',
    duration: '40s',
    direction: 'cw' as const,
    skills: [
      { name: 'Computer Networks', file: 'cn.svg' },
      { name: 'NumPy',             file: 'numpy.svg' },
      { name: 'Pandas',            file: 'pandas.svg' },
      { name: 'EDA',               file: 'eda.svg' },
      { name: 'Statistics',        file: 'stats.svg' },
      { name: 'ML Fundamentals',   file: 'ml.svg' },
      { name: 'NLP Fundamentals',  file: 'nlp.svg' },
      { name: 'AWS Amplify',       file: 'awsamplify.svg' },
      { name: 'AWS Lambda',        file: 'awslambda.svg' },
      { name: 'Linux',             file: 'linux.svg' },
    ],
  },
  {
    id: 4,
    diameter: 'clamp(460px, 64vw, 640px)',
    duration: '50s',
    direction: 'ccw' as const,
    skills: [
      { name: 'Unix',          file: 'unix.svg' },
      { name: 'Shell Script',  file: 'shell.svg' },
      { name: 'Git',           file: 'git.svg' },
      { name: 'GitHub',        file: 'github.svg' },
      { name: 'Vercel',        file: 'vercel.svg' },
      { name: 'HTML',          file: 'html5.svg' },
      { name: 'CSS',           file: 'css3.svg' },
      { name: 'React',         file: 'react.svg' },
      { name: 'Vite',          file: 'vite.svg' },
      { name: 'Tailwind CSS',  file: 'tailwindcss.svg' },
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────
const HEADING_CHARS = ['S', 'K', 'I', 'L', 'L', 'S'];

/** Seeded pseudo-random to keep SSR/client consistent */
function seededRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff;
    return (s >>> 0) / 0xffffffff;
  };
}

function getInitialOffsets() {
  const rng = seededRng(42);
  return HEADING_CHARS.map(() => {
    const angle = rng() * Math.PI * 2;
    const dist = 120 + rng() * 80;
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.7,
    };
  });
}

const INITIAL_OFFSETS = getInitialOffsets();

// ─── Component ────────────────────────────────────────────────────────────────
export default function SkillsSection() {
  const reduced = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const orbitRef = useRef<HTMLDivElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const obRef = useRef<IntersectionObserver | null>(null);

  // ── Radial assembly heading animation ────────────────────────────────────
  useEffect(() => {
    if (reduced) return;
    const h2 = headingRef.current;
    if (!h2) return;
    const spans = Array.from(h2.querySelectorAll<HTMLElement>('.skills-char'));
    if (!spans.length) return;

    function buildTimeline() {
      const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });

      // Set initial state
      spans.forEach((span, i) => {
        gsap.set(span, {
          x: INITIAL_OFFSETS[i].x,
          y: INITIAL_OFFSETS[i].y,
          opacity: 0,
          filter: 'blur(8px)',
        });
      });

      // Assemble in
      tl.to(spans, {
        x: 0,
        y: 0,
        opacity: 1,
        filter: 'blur(0px)',
        duration: 0.7,
        stagger: 0.08,
        ease: 'power3.out',
      });

      // Hold assembled ~1s then fade out
      tl.to(spans, {
        opacity: 0,
        filter: 'blur(4px)',
        duration: 0.4,
        stagger: 0.05,
        ease: 'power2.in',
      }, '+=1.0');

      return tl;
    }

    tlRef.current = buildTimeline();

    // IntersectionObserver: play/pause based on viewport
    const sectionEl = h2.closest('section') ?? h2;
    obRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            tlRef.current?.play();
          } else {
            tlRef.current?.pause();
          }
        });
      },
      { threshold: 0.1 }
    );
    obRef.current.observe(sectionEl);

    return () => {
      tlRef.current?.kill();
      obRef.current?.disconnect();
    };
  }, [reduced]);

  // ── Orbit pause/resume based on viewport ─────────────────────────────────
  useEffect(() => {
    if (reduced) return;
    const container = orbitRef.current;
    if (!container) return;

    const orbitOb = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const els = container.querySelectorAll<HTMLElement>('.skills-ring, .skills-icon-wrapper, .skills-icon-positioner, .skills-central-orb');
          els.forEach((el) => {
            el.style.animationPlayState = e.isIntersecting ? 'running' : 'paused';
          });
        });
      },
      { threshold: 0.05 }
    );
    orbitOb.observe(container);
    return () => orbitOb.disconnect();
  }, [reduced]);

  return (
    <section id="skills" className="py-24">
      {/* ── Heading ─────────────────────────────────────────────────────── */}
      <div className="skills-heading-container px-6 md:px-16 max-w-7xl mx-auto">
        <h2
          ref={headingRef}
          className="cert-heading"
          style={{ position: 'relative', display: 'inline-flex', gap: 0 }}
        >
          {HEADING_CHARS.map((char, i) => {
            const isCrimson = i >= 3;
            return (
              <span
                key={i}
                className={`skills-char ${isCrimson ? 'cert-heading-crimson' : 'cert-heading-white'}`}
                style={{ display: 'inline-block' }}
              >
                {char}
              </span>
            );
          })}
        </h2>
        <div className="cert-divider-row" aria-hidden="true">
          <div className="cert-divider-line" />
          <div className="cert-divider-diamond" />
          <div className="cert-divider-line" />
        </div>
      </div>

      {/* ── Orbit ───────────────────────────────────────────────────────── */}
      <div className="skills-orbit-container" ref={orbitRef}>
        {/* Central orb */}
        <div className="skills-central-orb" aria-hidden="true" />

        {rings.map((ring) => {
          const isCw = ring.direction === 'cw';
          const ringAnimName = isCw ? 'skills-rotate-cw' : 'skills-rotate-ccw';
          const iconAnimName = isCw ? 'skills-rotate-ccw' : 'skills-rotate-cw';
          const total = ring.skills.length;

          return (
            <div
              key={ring.id}
              className="skills-ring"
              style={{
                width: ring.diameter,
                height: ring.diameter,
                animationName: ringAnimName,
                animationDuration: ring.duration,
              }}
            >
              {ring.skills.map((skill, idx) => {
                const angle = (idx / total) * 360;
                return (
                  // Outer div: positioned at the circumference angle, stays fixed relative to ring
                  // Inner div: counter-rotates to cancel ring rotation, keeping icon upright
                  <div
                    key={skill.name}
                    className="skills-icon-positioner"
                    style={{
                      transform: `rotate(${angle}deg) translateX(50%)`,
                    }}
                  >
                    <div
                      className="skills-icon-wrapper"
                      style={{
                        animationName: iconAnimName,
                        animationDuration: ring.duration,
                        animationTimingFunction: 'linear',
                        animationIterationCount: 'infinite',
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/images/skills/${skill.file}`}
                        alt={skill.name}
                        className="skills-icon-img"
                        width={36}
                        height={36}
                      />
                      <span className="skills-icon-label">{skill.name}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* ── Skill groups grid ───────────────────────────────────────────── */}
      <div className="px-6 md:px-16 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          variants={staggerContainer}
          className="grid grid-cols-2 md:grid-cols-3 gap-8 mb-16"
        >
          {skillGroups.map((group) => (
            <motion.div key={group.group} variants={fadeUp}>
              <h3 className="text-xs uppercase tracking-widest text-[var(--accent)] mb-3">
                {group.group}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.skills.map((skill) => (
                  <span
                    key={skill}
                    className="text-sm px-3 py-1 rounded-full border border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>

      {/* ── Marquee ─────────────────────────────────────────────────────── */}
      <div className="py-6 border-y border-[var(--border)]">
        <Marquee speed={30}>
          {allSkills.map((skill) => (
            <span
              key={skill}
              className="text-sm font-mono px-4 py-1 text-[var(--text-muted)] shrink-0"
              style={{ fontFamily: 'var(--font-mono)' }}
            >
              {skill}
            </span>
          ))}
        </Marquee>
      </div>
    </section>
  );
}
