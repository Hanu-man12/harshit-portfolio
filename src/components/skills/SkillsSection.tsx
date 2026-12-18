'use client';
import React from 'react';
import { motion } from 'motion/react';
import { skillGroups } from '@/data/skills';
import Marquee from '@/components/ui/Marquee';
import SectionHeading from '@/components/ui/SectionHeading';
import { staggerContainer, fadeUp } from '@/lib/motion';
import { Marquee3D } from '@/components/ui/Marquee3D';

const allSkills = skillGroups.flatMap(g => g.skills);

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
  return (
    <section id="skills" className="py-24">
      {/* ── Heading — original SectionHeading with ScrollTrigger opacity ── */}
      <div className="px-6 md:px-16 max-w-7xl mx-auto">
        <SectionHeading title="SKILLS" />
      </div>

      {/* ── 3D Marquee scene ── */}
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

      {/* ── Skill groups grid — original preserved ── */}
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

      {/* ── Marquee strip — original preserved ── */}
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
