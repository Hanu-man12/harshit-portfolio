'use client';
/**
 * SkillsSection — Radial Assembly heading + side-by-side layout
 *
 * Heading animation (restored radial assembly):
 *   "SKILLS" is split into per-char <span class="skills-char"> elements.
 *   Each char starts scattered from centre (seeded offsets so SSR and client
 *   agree), blurred and transparent. A repeating GSAP timeline assembles them
 *   back to x:0/y:0 with a 0.08s stagger, holds ~1s, fades out and repeats.
 *   An IntersectionObserver plays/pauses the timeline with the viewport;
 *   prefers-reduced-motion renders the heading statically.
 *
 * Layout:
 *   Desktop — .skills-layout grid: Tech Stack pills left, 3D marquee right.
 *   Mobile  — single column, pills first, marquee underneath.
 */
import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'motion/react';
import { skillGroups } from '@/data/skills';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { Marquee3D } from '@/components/ui/Marquee3D';

// Icons confirmed real SVGs (> 400 bytes in public/images/skills/)
const ICON_MAP: Record<string, string> = {
  'C':            'c.svg',
  'C++':          'cplusplus.svg',
  'Java':         'java.svg',
  'Python':       'python.svg',
  'PHP':          'php.svg',
  'PostgreSQL':   'postgresql.svg',
  'MySQL':        'mysql.svg',
  'NumPy':        'numpy.svg',
  'Linux':        'linux.svg',
  'Git':          'git.svg',
  'GitHub':       'github.svg',
  'CSS':          'css3.svg',
  'React':        'react.svg',
  'Tailwind CSS': 'tailwindcss.svg',
  'Vite':         'vite.svg',
  'HTML':         'html5.svg',
  'Pandas':       'pandas.svg',
  'Vercel':       'vercel.svg',
};

// Category colour map for left-side tech stack pills
const CATEGORY_COLORS: Record<string, string> = {
  'Languages':       'rgba(59,130,246,0.15)',   // blue
  'Databases':       'rgba(139,92,246,0.15)',   // purple
  'CS Fundamentals': 'rgba(100,116,139,0.15)',  // slate/silver
  'Data / AI':       'rgba(16,185,129,0.15)',   // green
  'Cloud / DevOps':  'rgba(220,20,60,0.15)',    // crimson
  'Web':             'rgba(234,179,8,0.12)',    // amber
};
const CATEGORY_BORDER: Record<string, string> = {
  'Languages':       'rgba(59,130,246,0.4)',
  'Databases':       'rgba(139,92,246,0.4)',
  'CS Fundamentals': 'rgba(100,116,139,0.4)',
  'Data / AI':       'rgba(16,185,129,0.4)',
  'Cloud / DevOps':  'rgba(220,20,60,0.4)',
  'Web':             'rgba(234,179,8,0.35)',
};
const columns = [
  {
    reverse: false,
    skills: ['C', 'C++', 'Java', 'Python', 'PHP', 'SQL', 'PostgreSQL', 'MySQL', 'Oracle Database'],
  },
  {
    reverse: true,
    skills: ['Microsoft SQL Server', 'DSA', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks', 'NumPy', 'Pandas'],
  },
  {
    reverse: true,
    skills: ['EDA', 'Statistics', 'ML Fundamentals', 'NLP Fundamentals', 'AWS Amplify', 'AWS Lambda', 'Linux', 'Unix', 'Shell Scripting'],
  },
  {
    reverse: false,
    skills: ['Git', 'GitHub', 'Vercel', 'HTML', 'CSS', 'React', 'Vite', 'Tailwind CSS'],
  },
];

// ── Radial assembly heading helpers ─────────────────────────────────────
const HEADING_CHARS = ['S', 'K', 'I', 'L', 'L', 'S'];

/** Seeded pseudo-random so server and client compute identical offsets. */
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
    const dist = 120 + rng() * 80; // x: ±120–200px, y: ±80–160px
    return {
      x: Math.cos(angle) * dist,
      y: Math.sin(angle) * dist * 0.8,
    };
  });
}

const INITIAL_OFFSETS = getInitialOffsets();

export default function SkillsSection() {
  const reduced = useReducedMotion();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);
  const obRef = useRef<IntersectionObserver | null>(null);

  // ── Radial assembly heading: scatter → assemble → hold → fade → repeat ──
  useEffect(() => {
    if (reduced) return;
    const h2 = headingRef.current;
    if (!h2) return;
    const spans = Array.from(h2.querySelectorAll<HTMLElement>('.skills-char'));
    if (!spans.length) return;

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.2 });
    spans.forEach((span, i) => {
      gsap.set(span, {
        x: INITIAL_OFFSETS[i].x,
        y: INITIAL_OFFSETS[i].y,
        opacity: 0,
        filter: 'blur(8px)',
      });
    });
    tl.to(spans, {
      x: 0,
      y: 0,
      opacity: 1,
      filter: 'blur(0px)',
      duration: 0.7,
      stagger: 0.08,
      ease: 'power3.out',
    });
    tl.to(spans, {
      opacity: 0,
      filter: 'blur(4px)',
      duration: 0.4,
      stagger: 0.05,
      ease: 'power2.in',
    }, '+=1.0');
    tlRef.current = tl;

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
      tl.kill();
      tlRef.current = null;
      obRef.current?.disconnect();
    };
  }, [reduced]);

  return (
    <section id="skills" className="py-24 overflow-x-clip">
      {/* ── Heading — radial assembly + divider row, same classes as other sections ── */}
      <div className="cert-heading-block">
        <h2
          ref={headingRef}
          className="cert-heading"
          style={{ position: 'relative', display: 'inline-flex', gap: 0 }}
          suppressHydrationWarning
        >
          {HEADING_CHARS.map((char, i) => (
            <span
              key={i}
              className={`skills-char ${i >= 3 ? 'cert-heading-crimson' : 'cert-heading-white'}`}
              style={{ display: 'inline-block' }}
            >
              {char}
            </span>
          ))}
        </h2>
        <div className="cert-divider-row" aria-hidden="true" style={{ marginBottom: '2.5rem' }}>
          <div className="cert-divider-line" />
          <div className="cert-divider-diamond" />
          <div className="cert-divider-line" />
        </div>
      </div>

      {/* ── Side-by-side layout: Tech Stack pills left, 3D marquee right ── */}
      <div className="skills-layout">
        {/* LEFT — Tech Stack pills (first on desktop and mobile) */}
        <div className="skills-left">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8"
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
                      className="text-sm px-3 py-1 rounded-full border transition-colors"
                      style={{
                        background: CATEGORY_COLORS[group.group] ?? 'rgba(220,20,60,0.08)',
                        borderColor: CATEGORY_BORDER[group.group] ?? 'rgba(220,20,60,0.25)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* RIGHT — 3D vertical marquee columns (second on desktop, underneath on mobile) */}
        <div className="skills-right">
          <div className="skills-3d-wrapper" aria-label="Technology skills">
            <div className="skills-3d-scene">
              {columns.map((col, i) => (
                <Marquee3D key={i} reverse={col.reverse} pauseOnHover duration={20}>
                  {col.skills.map((skill) => {
                    const iconFile = ICON_MAP[skill];
                    return (
                      <div key={skill} className="skills-pill">
                        {/* Reserved logo slot — same size whether SVG present or not */}
                        <span className="skills-pill-logo-slot">
                          {iconFile && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={`/images/skills/${iconFile}`}
                              alt=""
                              aria-hidden="true"
                              className="skills-pill-icon"
                              width={18}
                              height={18}
                            />
                          )}
                        </span>
                        <span className="skills-pill-name">{skill}</span>
                      </div>
                    );
                  })}
                </Marquee3D>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
