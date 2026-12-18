'use client';
import React from 'react';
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
  return (
    <section id="skills" className="cert-section">
      {/* Heading */}
      <div className="cert-heading-block">
        <h2 className="cert-heading" aria-label="Skills">
          <span className="cert-heading-white">SKI</span>
          <span className="cert-heading-crimson">LLS</span>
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
