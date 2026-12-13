'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Project, ProjectFilterGroup } from '@/types';
import { ArrowUpRightIcon, LockIcon } from './SiteIcons';
import { ProjectWireframe } from './WireframeVisuals';

const FILTER_GROUPS: ProjectFilterGroup[] = [
  'All',
  'Full-Stack Web',
  'Systems & Tooling',
  'Vision & Quant',
];

export function ProjectsSection({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectFilterGroup>('All');

  const visibleProjects =
    filter === 'All'
      ? projects
      : projects.filter((project) => project.filterGroup === filter);

  const heroProject = filter === 'All' ? visibleProjects[0] : null;
  const gridProjects = heroProject ? visibleProjects.slice(1) : visibleProjects;

  return (
    <section
      id="projects"
      className="sd-section"
      aria-labelledby="projects-title"
    >
      <div className="sd-sec-head sd-sec-head-wrap">
        <div>
          <p className="sd-eyebrow">02 // Selected Work</p>
          <h2 id="projects-title" className="sd-h2">
            Shipped projects
          </h2>
          <p className="sd-sec-desc" style={{ marginTop: '12px' }}>
            Flagship local-first LaTeX workstation followed by computer vision,
            quantitative finance, hardware telemetry, and web platforms.
          </p>
        </div>

        <div className="sd-filters" role="group" aria-label="Filter projects">
          {FILTER_GROUPS.map((group) => {
            const count =
              group === 'All'
                ? projects.length
                : projects.filter((p) => p.filterGroup === group).length;
            return (
              <button
                key={group}
                type="button"
                className="sd-chip"
                aria-pressed={filter === group}
                onClick={() => setFilter(group)}
              >
                <span>{group}</span>
                <b>{count}</b>
              </button>
            );
          })}
        </div>
      </div>

      {heroProject && (
        <article className="sd-pcard sd-pcard-lead sd-pcard-hero">
          <Link
            href={`/project/${heroProject.id}`}
            scroll={false}
            className="sd-pcard-art"
            aria-label={`Inspect dossier for ${heroProject.title}`}
          >
            <div className="sd-pcard-layer-base">
              <ProjectWireframe
                visualKey={heroProject.visualKey}
                mode="wireframe"
                decorative
              />
            </div>
            <div className="sd-pcard-layer-hover" aria-hidden="true">
              <ProjectWireframe
                visualKey={heroProject.visualKey}
                mode="telemetry"
                decorative
              />
            </div>
            <span className="sd-pcard-inspect">
              Inspect Dossier
              <ArrowUpRightIcon />
            </span>
          </Link>

          <div className="sd-pcard-body">
            <div className="sd-pcard-meta">
              <span className="sd-mono-id">
                FLAGSHIP · {heroProject.projectNumber} · {heroProject.version}
              </span>
              <div className="sd-pcard-badges">
                <span className="sd-badge">{heroProject.category}</span>
                <span className="sd-status sd-status-live">
                  {heroProject.status}
                </span>
              </div>
            </div>

            <h3>
              <Link href={`/project/${heroProject.id}`} scroll={false}>
                {heroProject.title}
              </Link>
            </h3>

            <p className="sd-pcard-desc">{heroProject.shortDescription}</p>

            <div className="sd-stack" aria-label="Tech stack">
              {heroProject.techStack.map((tech) => (
                <span key={tech} className="sd-stack-tag">
                  {tech}
                </span>
              ))}
            </div>

            <dl className="sd-metrics">
              {heroProject.stats.slice(0, 2).map((stat) => (
                <div key={stat.label}>
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <div className="sd-pcard-actions">
              <Link
                href={`/project/${heroProject.id}`}
                scroll={false}
                className="sd-btn sd-btn-primary sd-btn-sm"
              >
                Dossier
                <ArrowUpRightIcon />
              </Link>

              {heroProject.demoUrl && (
                <a
                  href={heroProject.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-btn sd-btn-ghost sd-btn-sm"
                >
                  Live Demo
                  <ArrowUpRightIcon />
                </a>
              )}

              {heroProject.githubUrl && !heroProject.isPrivate && (
                <a
                  href={heroProject.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-btn sd-btn-ghost sd-btn-sm"
                >
                  GitHub
                  <ArrowUpRightIcon />
                </a>
              )}
            </div>
          </div>
        </article>
      )}

      <div className="sd-proj-grid-compact">
        {gridProjects.map((project) => {
          const hasLiveDemo = Boolean(
            project.demoUrl && !project.demoUrl.includes('github')
          );
          const hasPublicRepo = Boolean(project.githubUrl && !project.isPrivate);

          return (
            <article key={project.id} className="sd-pcard sd-pcard-compact">
              <Link
                href={`/project/${project.id}`}
                scroll={false}
                className="sd-pcard-art sd-pcard-art-compact"
                aria-label={`Inspect dossier for ${project.title}`}
              >
                <div className="sd-pcard-layer-base">
                  <ProjectWireframe
                    visualKey={project.visualKey}
                    mode="wireframe"
                    decorative
                  />
                </div>
                <div className="sd-pcard-layer-hover" aria-hidden="true">
                  <ProjectWireframe
                    visualKey={project.visualKey}
                    mode="telemetry"
                    decorative
                  />
                </div>
                <span className="sd-pcard-corner" aria-hidden="true">
                  <ArrowUpRightIcon />
                </span>
              </Link>

              <div className="sd-pcard-body sd-pcard-body-compact">
                <div className="sd-pcard-meta">
                  <span className="sd-mono-id">{project.projectNumber}</span>
                  <span
                    className={`sd-status ${
                      project.isPrivate ? 'sd-status-priv' : 'sd-status-live'
                    }`}
                  >
                    {project.isPrivate && <LockIcon />}
                    {project.status}
                  </span>
                </div>

                <h3>
                  <Link href={`/project/${project.id}`} scroll={false}>
                    {project.title}
                  </Link>
                </h3>

                <p className="sd-pcard-desc sd-pcard-desc-compact">
                  {project.shortDescription}
                </p>

                <div className="sd-stack sd-stack-compact" aria-label="Tech stack">
                  {project.techStack.slice(0, 3).map((tech) => (
                    <span key={tech} className="sd-stack-tag">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="sd-pcard-actions sd-pcard-actions-compact">
                  <Link
                    href={`/project/${project.id}`}
                    scroll={false}
                    className="sd-text-link sd-pcard-link-sm"
                  >
                    Dossier
                    <ArrowUpRightIcon />
                  </Link>

                  {hasLiveDemo && project.demoUrl ? (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sd-btn sd-btn-ghost sd-btn-xs"
                    >
                      Live
                      <ArrowUpRightIcon />
                    </a>
                  ) : hasPublicRepo && project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sd-btn sd-btn-ghost sd-btn-xs"
                    >
                      Code
                      <ArrowUpRightIcon />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
