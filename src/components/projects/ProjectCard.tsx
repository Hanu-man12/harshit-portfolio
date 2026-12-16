import Image from 'next/image';
import { ExternalLink } from 'lucide-react';

function GithubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.021c0 4.428 2.865 8.185 6.839 9.504.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.605-3.369-1.342-3.369-1.342-.454-1.154-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.021C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

interface Project {
  slug: string; title: string; tagline: string; description: string;
  tech: string[]; image: string;
  github: string | null; live: string | null;
  featured: boolean; visible: boolean;
}

export default function ProjectCard({ project }: { project: Project }) {
  // Only show links row if there is at least one external link
  const hasLinks = project.github || project.live;

  return (
    <div className="proj-card">
      {/* Image — landscape, fixed width on desktop */}
      <div className="proj-card-img-wrap" data-slug={project.slug}>
        <Image
          src={project.image}
          alt={project.title}
          fill
          className="proj-card-img"
          sizes="(max-width: 640px) 100vw, 380px"
        />
      </div>

      {/* Content */}
      <div className="proj-card-content">
        <h3 className="proj-card-title">{project.title}</h3>
        <p className="proj-card-tagline">{project.tagline}</p>
        <p className="proj-card-desc">{project.description}</p>

        <div className="proj-card-tech">
          {project.tech.map(t => (
            <span key={t} className="proj-card-tech-tag">{t}</span>
          ))}
        </div>

        {/* External links only — View Details removed */}
        {hasLinks && (
          <div className="proj-card-links">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} on GitHub`}
                className="proj-card-link-icon"
              >
                <GithubIcon size={18} />
                <span className="proj-card-link-label">GitHub</span>
              </a>
            )}
            {project.live && project.slug !== 'event-management' && (
              <a
                href={project.live}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${project.title} live site`}
                className="proj-card-link-icon"
              >
                <ExternalLink size={18} />
                <span className="proj-card-link-label">Live</span>
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
