'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, LockKeyhole, X } from 'lucide-react';
import type { Project } from '@/types';
import { CopyButton } from './Controls';
import { ProjectArt } from './ProjectArt';
import { ProjectWireframe } from './WireframeVisuals';

function Diagram({ project }: { project: Project }) {
  const [split, setSplit] = useState(50);
  return (
    <figure className="study">
      <div>
        <ProjectWireframe
          visualKey={project.visualKey}
          mode="telemetry"
          decorative
          transparentBg
        />
        <div style={{ clipPath: 'inset(0 ' + (100 - split) + '% 0 0)' }}>
          <ProjectWireframe
            visualKey={project.visualKey}
            mode="wireframe"
            decorative
            transparentBg
          />
        </div>
        <span style={{ left: split + '%' }} />
      </div>
      <input
        type="range"
        aria-label="Compare wireframe and telemetry"
        aria-valuetext={split + '% wireframe'}
        value={split}
        onChange={(e) => setSplit(e.currentTarget.valueAsNumber)}
      />
      <figcaption>
        <span>Wireframe</span> <span>Telemetry</span>
      </figcaption>
    </figure>
  );
}

export function ProjectStory({
  project: p,
  onClose,
}: {
  project: Project;
  onClose?: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    el.showModal();
    return () => el.close();
  }, []);
  const Title = onClose ? 'h2' : 'h1';
  const repo = p.isPrivate ? undefined : p.githubUrl;
  const story = (
    <article className="story">
      <div className="story-meta">
        {p.category} · {p.year}
      </div>
      <Title id="story-title">{p.title}</Title>
      <p>{p.fullDescription}</p>
      <div className="story-actions">
        {p.demoUrl && (
          <a
            className="press primary"
            target="_blank"
            rel="noopener noreferrer"
            href={p.demoUrl}
          >
            Visit site <ArrowUpRight size={16} />
          </a>
        )}
        {repo && (
          <a
            className="press frost"
            target="_blank"
            rel="noopener noreferrer"
            href={repo}
          >
            GitHub <ArrowUpRight size={16} />
          </a>
        )}
        {p.isPrivate && (
          <span>
            <LockKeyhole size={15} />
            Private repository
          </span>
        )}
      </div>
      <ProjectArt project={p} />
      <h3>Features</h3>
      <ul>
        {p.features.map((f) => (
          <li key={f}>{f}</li>
        ))}
      </ul>
      <h3>Built with</h3>
      <p>{p.techStack.join(' · ')}</p>
      <details>
        <summary>Technical details</summary>
        <p>{p.architectureNote}</p>
        <dl>
          {[
            ...p.stats,
            { label: 'Release', value: p.version + ' · ' + p.status },
          ].map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {p.id === 1 && repo && (
          <div className="clone">
            <code>git clone {repo}.git</code>
            <CopyButton
              value={'git clone ' + repo + '.git'}
              label="Copy command"
            />
          </div>
        )}
      </details>
      <details>
        <summary>Compare diagrams</summary>
        <Diagram project={p} />
      </details>
    </article>
  );
  if (!onClose) return story;
  return (
    <dialog
      ref={dialog}
      className="project-sheet"
      aria-labelledby="story-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.currentTarget === e.target) onClose();
      }}
    >
      <div>
        <header>
          <a href={'/project/' + p.id}>
            Open full page <ArrowUpRight size={15} />
          </a>
          <button aria-label="Close project" onClick={onClose}>
            <X size={19} />
          </button>
        </header>
        {story}
      </div>
    </dialog>
  );
}
