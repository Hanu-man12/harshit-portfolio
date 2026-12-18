'use client';
import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotion } from '@/lib/useReducedMotion';
import { Marquee3D } from '@/components/ui/Marquee3D';

// Icons confirmed > 400 bytes (real SVGs from public/images/skills/)
// vercel.svg and pandas.svg both confirmed as real SVGs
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

export default function SkillsSection() {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const reduced = useReducedMotion();

  // Heading: repeating ~6 s radial-assembly GSAP cycle
  useEffect(() => {
    const el = headingRef.current;
    if (!el) return;

    if (reduced) {
      gsap.set(el, { opacity: 1, y: 0 });
      return;
    }

    let nextCall: gsap.core.Tween | null = null;

    function runCycle() {
      if (!el) return;
      gsap.set(el, { opacity: 0, y: 44 });

      const tl = gsap.timeline({
        onComplete: () => {
          nextCall = gsap.delayedCall(1.1, runCycle) as unknown as gsap.core.Tween;
        },
      });

      tl.to(el, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' })
        .to(el, { opacity: 1, duration: 3.6, ease: 'none' })
        .to(el, { opacity: 0, y: -20, duration: 0.5, ease: 'power2.in' });
    }

    const init = gsap.delayedCall(0.2, runCycle) as unknown as gsap.core.Tween;

    return () => {
      init.kill();
      nextCall?.kill();
      gsap.killTweensOf(el);
      gsap.set(el, { clearProps: 'all' });
    };
  }, [reduced]);

  return (
    <section id="skills" className="cert-section">
      {/* Heading */}
      <div className="cert-heading-block">
        <h2
          ref={headingRef}
          className="cert-heading"
          aria-label="Technical Skills"
          suppressHydrationWarning
        >
          <span className="cert-heading-white">TECHNICAL&nbsp;</span>
          <span className="cert-heading-crimson">SKILLS</span>
        </h2>
      </div>

      {/* Divider */}
      <div className="cert-divider-row" aria-hidden="true">
        <div className="cert-divider-line" />
        <div className="cert-divider-diamond" />
        <div className="cert-divider-line" />
      </div>

      {/* 3D Marquee scene */}
      <div className="skills-3d-wrapper" aria-label="Technology skills">
        <div className="skills-3d-scene">
          {columns.map((col, i) => (
            <Marquee3D key={i} reverse={col.reverse} pauseOnHover duration={20}>
              {col.skills.map((skill) => {
                const iconFile = ICON_MAP[skill];
                return (
                  <div key={skill} className="skills-pill">
                    {iconFile && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/images/skills/${iconFile}`}
                        alt={skill}
                        className="skills-pill-icon"
                      />
                    )}
                    <span className="skills-pill-name">{skill}</span>
                  </div>
                );
              })}
            </Marquee3D>
          ))}
        </div>
      </div>
    </section>
  );
}
