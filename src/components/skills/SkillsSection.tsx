'use client';
import React, { useEffect, useState } from 'react';

// Icons confirmed > 400 bytes (real SVGs from public/images/skills/)
const ICON_MAP: Record<string, string> = {
  'CSS': '/images/skills/css3.svg',
  'React': '/images/skills/react.svg',
  'Vite': '/images/skills/vite.svg',
  'Tailwind CSS': '/images/skills/tailwindcss.svg',
  'C': '/images/skills/c.svg',
  'C++': '/images/skills/cplusplus.svg',
  'Java': '/images/skills/java.svg',
  'Python': '/images/skills/python.svg',
  'PHP': '/images/skills/php.svg',
  'PostgreSQL': '/images/skills/postgresql.svg',
  'MySQL': '/images/skills/mysql.svg',
  'NumPy': '/images/skills/numpy.svg',
  'Linux': '/images/skills/linux.svg',
  'Git': '/images/skills/git.svg',
  'GitHub': '/images/skills/github.svg',
};

const LOOPS = [
  { id: 1, skills: ['HTML', 'CSS', 'React', 'Vite', 'Tailwind CSS'] },
  { id: 2, skills: ['C', 'C++', 'Java', 'Python', 'PHP', 'SQL'] },
  { id: 3, skills: ['PostgreSQL', 'MySQL', 'Oracle Database', 'Microsoft SQL Server'] },
  { id: 4, skills: ['DSA', 'OOP', 'DBMS', 'Operating Systems', 'Computer Networks'] },
  { id: 5, skills: ['NumPy', 'Pandas', 'EDA', 'Statistics', 'ML Fundamentals', 'NLP Fundamentals'] },
  { id: 6, skills: ['AWS Amplify', 'AWS Lambda', 'Linux', 'Unix', 'Shell Scripting', 'Git', 'GitHub', 'Vercel'] },
];

const RADII_DESKTOP = [180, 260, 340, 420, 510, 600];
const RADII_TABLET  = [126, 182, 238, 294, 357, 420];
const RADII_MOBILE  = [90,  160, 230, 294, 357, 420];

export default function SkillsSection() {
  const [radii, setRadii] = useState(RADII_DESKTOP);

  useEffect(() => {
    function updateRadii() {
      const w = window.innerWidth;
      if (w < 768) setRadii(RADII_MOBILE);
      else if (w < 1024) setRadii(RADII_TABLET);
      else setRadii(RADII_DESKTOP);
    }
    updateRadii();
    window.addEventListener('resize', updateRadii);
    return () => window.removeEventListener('resize', updateRadii);
  }, []);

  return (
    <section id="skills" className="skills-section">
      <div className="skills-orbit-container">
        {/* Central heading */}
        <div className="skills-centre-heading">
          <h2>
            <span className="cert-heading-white">SKI</span>
            <span className="cert-heading-crimson">LLS</span>
          </h2>
        </div>

        {/* Rings */}
        {LOOPS.map((loop, loopIdx) => {
          const radius = radii[loopIdx];
          return (
            <div
              key={loop.id}
              className={`skills-ring skills-ring-${loop.id}`}
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                width: `${radius * 2}px`,
                height: `${radius * 2}px`,
                marginLeft: `-${radius}px`,
                marginTop: `-${radius}px`,
                borderRadius: '50%',
              }}
            >
              {loop.skills.map((skill, skillIdx) => {
                const angleDeg = (360 / loop.skills.length) * skillIdx;
                const iconSrc = ICON_MAP[skill] ?? null;
                return (
                  <div
                    key={skill}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      width: 0,
                      height: 0,
                      transform: `rotate(${angleDeg}deg) translateX(${radius}px)`,
                    }}
                  >
                    {/* Counter-rotation animation only — no translate here */}
                    <div className={`skills-pill-counter skills-counter-ring-${loop.id}`}>
                      {/* Centering translate is on this child, away from the animated transform */}
                      <div style={{ position: 'absolute', transform: 'translate(-50%, -50%)' }}>
                        <div className="skills-pill">
                          {iconSrc && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={iconSrc}
                              width={18}
                              height={18}
                              alt={skill}
                              style={{ display: 'block' }}
                            />
                          )}
                          <span>{skill}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </section>
  );
}
