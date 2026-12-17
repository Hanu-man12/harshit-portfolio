# Skills Section Upgrade — Report

## Icons Downloaded from Simple Icons CDN

| Filename | Source |
|----------|--------|
| c.svg | https://cdn.simpleicons.org/c |
| cplusplus.svg | https://cdn.simpleicons.org/cplusplus |
| java.svg | https://cdn.simpleicons.org/java |
| python.svg | https://cdn.simpleicons.org/python |
| php.svg | https://cdn.simpleicons.org/php |
| postgresql.svg | https://cdn.simpleicons.org/postgresql |
| mysql.svg | https://cdn.simpleicons.org/mysql |
| oracle.svg | https://cdn.simpleicons.org/oracle |
| microsoftsqlserver.svg | https://cdn.simpleicons.org/microsoftsqlserver |
| numpy.svg | https://cdn.simpleicons.org/numpy |
| pandas.svg | https://cdn.simpleicons.org/pandas |
| git.svg | https://cdn.simpleicons.org/git |
| github.svg | https://cdn.simpleicons.org/github |
| linux.svg | https://cdn.simpleicons.org/linux |
| html5.svg | https://cdn.simpleicons.org/html5 |
| css3.svg | https://cdn.simpleicons.org/css3 |
| react.svg | https://cdn.simpleicons.org/react |
| vite.svg | https://cdn.simpleicons.org/vite |
| tailwindcss.svg | https://cdn.simpleicons.org/tailwindcss |
| amazonaws.svg | https://cdn.simpleicons.org/amazonaws |
| vercel.svg | https://cdn.simpleicons.org/vercel |

## Icons Using Crimson Placeholder (no Simple Icons entry)

| Filename | Abbreviation | Skill |
|----------|-------------|-------|
| sql.svg | SQL | SQL |
| dsa.svg | DSA | DSA |
| oop.svg | OOP | OOP |
| dbms.svg | DBM | DBMS |
| os.svg | OS | Operating Systems |
| cn.svg | CN | Computer Networks |
| eda.svg | EDA | EDA |
| stats.svg | STS | Statistics |
| ml.svg | ML | ML Fundamentals |
| nlp.svg | NLP | NLP Fundamentals |
| awsamplify.svg | AMP | AWS Amplify |
| awslambda.svg | LAM | AWS Lambda |
| unix.svg | UNX | Unix |
| shell.svg | SH | Shell Scripting |

## Rings Implemented

**4 rings** (inner to outer), alternating clockwise/counter-clockwise.

| Ring | Direction | Duration | Skills |
|------|-----------|----------|--------|
| Ring 1 (clamp 160–220px) | Clockwise | 20s | C, C++, Java, Python, PHP, SQL |
| Ring 2 (clamp 260–360px) | Counter-clockwise | 30s | PostgreSQL, MySQL, Oracle DB, MS SQL Server, DSA, OOP, DBMS, Operating Systems |
| Ring 3 (clamp 360–500px) | Clockwise | 40s | Computer Networks, NumPy, Pandas, EDA, Statistics, ML Fundamentals, NLP Fundamentals, AWS Amplify, AWS Lambda, Linux |
| Ring 4 (clamp 460–640px) | Counter-clockwise | 50s | Unix, Shell Script, Git, GitHub, Vercel, HTML, CSS, React, Vite, Tailwind CSS |

**Total skills displayed:** 34 (6 + 8 + 10 + 10)

## Heading Animation

- GSAP radial assembly: each letter of "SKILLS" starts scattered (±120–200px random offset, blur 8px, opacity 0) and converges to position with `power3.out` easing, 0.08s stagger
- Repeats every ~5–6 seconds (`repeat: -1`, `repeatDelay: 1.2`)
- IntersectionObserver starts/pauses animation based on viewport visibility
- `prefers-reduced-motion`: no animation, heading shown statically
- Split: "SKI" = `cert-heading-white`, "LLS" = `cert-heading-crimson`

## TypeScript Result

```
npx tsc --noEmit → Exit 0 (no errors)
```

## Build Result

```
npm run build → ✓ Compiled successfully in 5.5s
                ✓ Generating static pages (14/14)
                Exit 0 (no errors, 2 expected metadataBase warnings unrelated to this change)
```

## Limitations / Issues

- `amazonaws.svg` downloaded from SimpleIcons (generic AWS icon); used as cloud provider fallback since `awsamplify` and `awslambda` are not in SimpleIcons
- The orbit icon positioning uses CSS `transform: rotate(angle) translateX(50%) rotate(-angle)` — the `50%` refers to half the ring's CSS diameter resolved at runtime, so icons land exactly on the ring circumference
- Icons stay upright via counter-rotation animation matching parent ring duration
- IntersectionObserver pauses orbit CSS animations when section is off-screen for performance

## Modified Files

1. `src/components/skills/SkillsSection.tsx` — completely replaced with new implementation
2. `src/app/globals.css` — appended skills orbit CSS (~90 lines)
3. `public/images/skills/` — created directory, 35 SVG files added (21 downloaded, 14 placeholders)
