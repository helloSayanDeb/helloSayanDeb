'use client';

import React, { useEffect, useId, useState } from 'react';
import Link from 'next/link';
import type { Project } from '@/types';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CloseIcon,
  LockIcon,
} from './SiteIcons';
import { ProjectWireframe } from './WireframeVisuals';

interface DossierViewProps {
  project: Project;
  onClose?: () => void;
  isStandalone?: boolean;
}

export function DossierView({
  project,
  onClose,
  isStandalone = false,
}: DossierViewProps) {
  const uid = useId().replace(/:/g, '');
  const [splitPct, setSplitPct] = useState(50);

  useEffect(() => {
    if (isStandalone) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
    };
  }, [isStandalone, onClose]);

  const hasLiveDemo = Boolean(
    project.demoUrl && !project.demoUrl.includes('github')
  );
  const hasPublicRepo = Boolean(project.githubUrl && !project.isPrivate);

  const card = (
    <article
      className="sd-dbox"
      role={isStandalone ? undefined : 'dialog'}
      aria-modal={isStandalone ? undefined : true}
      aria-labelledby={`sd-dossier-title-${uid}`}
    >
      {!isStandalone && onClose && (
        <button
          type="button"
          className="sd-xbtn"
          aria-label="Close project dossier"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      )}

      <div className="sd-dart">
        <div className="sd-dart-layer">
          <ProjectWireframe
            visualKey={project.visualKey}
            mode="wireframe"
            transparentBg
            decorative
          />
        </div>
        <div
          className="sd-dart-layer sd-dart-overlay"
          style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          aria-hidden="true"
        >
          <ProjectWireframe
            visualKey={project.visualKey}
            mode="telemetry"
            transparentBg
            decorative
          />
        </div>

        <span className="sd-dart-label sd-dart-label-left">Wireframe</span>
        <span className="sd-dart-label sd-dart-label-right">Telemetry</span>

        <div className="sd-split" style={{ left: `${splitPct}%` }}>
          <b>⟷</b>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={splitPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={splitPct}
          aria-valuetext={`${splitPct}% Wireframe, ${100 - splitPct}% Telemetry`}
          onChange={(e) => setSplitPct(Number(e.target.value))}
          aria-label="Compare software wireframe and telemetry blueprint"
        />
      </div>

      <div className="sd-dtxt">
        <div className="sd-dtxt-top">
          <span className="sd-mono-id">
            No. {project.projectNumber} · {project.version}
          </span>
          <div className="sd-pcard-badges">
            <span className="sd-badge">{project.category}</span>
            <span
              className={`sd-status ${
                project.isPrivate ? 'sd-status-priv' : 'sd-status-live'
              }`}
            >
              {project.isPrivate && <LockIcon />}
              {project.status}
            </span>
          </div>
        </div>

        {isStandalone ? (
          <h1 id={`sd-dossier-title-${uid}`}>{project.title}</h1>
        ) : (
          <h2 id={`sd-dossier-title-${uid}`}>{project.title}</h2>
        )}

        <p className="sd-lead" style={{ marginTop: '12px' }}>
          {project.shortDescription}
        </p>

        <p className="sd-dossier-full">{project.fullDescription}</p>

        <ul className="sd-features">
          {project.features.map((feat, idx) => (
            <li key={idx}>{feat}</li>
          ))}
        </ul>

        <div className="sd-arch-note">
          <p className="sd-eyebrow">Architecture Note</p>
          <p>{project.architectureNote}</p>
        </div>

        <dl className="sd-dossier-dl">
          {project.stats.map((s) => (
            <div key={s.label}>
              <dt>{s.label}</dt>
              <dd>{s.value}</dd>
            </div>
          ))}
          <div>
            <dt>Tech Stack</dt>
            <dd>{project.techStack.join(' · ')}</dd>
          </div>
          <div>
            <dt>Repository</dt>
            <dd>{project.isPrivate ? 'Private Repository' : 'Public Open Source'}</dd>
          </div>
        </dl>

        <div className="sd-dossier-actions">
          {hasLiveDemo && project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-btn sd-btn-primary"
            >
              Launch Live Demo
              <ArrowUpRightIcon />
            </a>
          )}
          {hasPublicRepo && project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="sd-btn sd-btn-ghost sd-btn-sm"
            >
              GitHub Repo
              <ArrowUpRightIcon />
            </a>
          )}
          {project.isPrivate && !hasLiveDemo && (
            <span className="sd-private-note" style={{ marginLeft: 0 }}>
              <LockIcon />
              Private Repository
            </span>
          )}
          {isStandalone ? (
            <Link href="/" className="sd-text-link">
              <ArrowLeftIcon />
              Return to portfolio
            </Link>
          ) : (
            onClose && (
              <button
                type="button"
                onClick={onClose}
                className="sd-text-link"
              >
                Close dossier
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );

  if (isStandalone) return card;

  return (
    <div
      className="sd-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      {card}
    </div>
  );
}
