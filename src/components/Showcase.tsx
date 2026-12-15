'use client';

import { ProjectArt } from './ProjectArt';
import Link from 'next/link';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowUpRight,
  Database,
  Feather,
  Files,
  Globe,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  ScanFace,
} from 'lucide-react';
import { projects } from '@/data/projects';
import { skills } from '@/data/profile';
import { Mark } from './Controls';

function Skill({ skill }: { skill: (typeof skills)[number] }) {
  const [label, slug, color] = skill;
  const Icon = (
    {
      database: Database,
      scan: ScanFace,
      files: Files,
      key: KeyRound,
    } as Record<string, typeof Database>
  )[slug];
  return (
    <button
      className="skill"
      aria-label={label}
      onClick={(e) => e.currentTarget.focus()}
    >
      {Icon ? <Icon size={20} /> : <Mark name={slug} color={color} />}
      <span className="tip" aria-hidden="true">
        {label}
      </span>
    </button>
  );
}

export function Skills() {
  const [open, setOpen] = useState(false);
  const [below, setBelow] = useState(false);
  function showGrid() {
    setBelow((trigger.current?.getBoundingClientRect().top ?? 0) < 222);
    setOpen(true);
  }
  const closeTimer = useRef<number | undefined>(undefined);
  const hovering = useRef(false);
  const container = useRef<HTMLSpanElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('focusin', close);
    return () => {
      clearTimeout(closeTimer.current);
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('focusin', close);
    };
  }, [open]);
  return (
    <div className="tools" id="capabilities">
      <span>Toolkit</span>
      <div>
        {skills.slice(0, 6).map((s) => (
          <Skill key={s[1]} skill={s} />
        ))}
        <span
          ref={container}
          className="extra"
          onPointerEnter={(e) => {
            if (e.pointerType !== 'mouse') return;
            clearTimeout(closeTimer.current);
            hovering.current = true;
            showGrid();
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== 'mouse') return;
            hovering.current = false;
            closeTimer.current = window.setTimeout(() => {
              if (!container.current?.querySelector(':focus-visible'))
                setOpen(false);
            }, 140);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
              trigger.current?.focus();
            }
          }}
        >
          <button
            ref={trigger}
            aria-expanded={open}
            aria-controls="skill-grid"
            aria-label={'Show ' + (skills.length - 6) + ' more skills'}
            onClick={(event) => {
              if (!hovering.current || event.detail === 0) {
                if (open) setOpen(false);
                else showGrid();
              }
            }}
          >
            +{skills.length - 6}
          </button>
          <span id="skill-grid" data-below={below} hidden={!open}>
            {skills.slice(6).map((s) => (
              <Skill key={s[1]} skill={s} />
            ))}
          </span>
        </span>
      </div>
    </div>
  );
}

export function ProjectMention({ id }: { id: number }) {
  const project = projects.find((p) => p.id === id)!;
  const [show, setShow] = useState(false);
  const link = useRef<HTMLAnchorElement>(null);
  function reveal() {
    const el = link.current!;
    const rect = el.getBoundingClientRect();
    const half = Math.min(166, (innerWidth - 36) / 2);
    el.style.setProperty(
      '--offset',
      Math.min(
        innerWidth - 18 - half - rect.left,
        Math.max(half + 18 - rect.left, rect.width / 2),
      ) + 'px',
    );
    el.dataset.below = String(rect.top < 215);
    setShow(true);
  }
  return (
    <Link
      ref={link}
      href={'/project/' + id}
      scroll={false}
      className="mention"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') reveal();
      }}
      onPointerLeave={() => setShow(false)}
      onFocus={(e) => {
        if (e.currentTarget.matches(':focus-visible')) reveal();
      }}
      onBlur={() => setShow(false)}
      onClick={() => setShow(false)}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setShow(false);
      }}
    >
      {id === 1 ? (
        <Feather color="var(--accent)" />
      ) : (
        <Lightbulb color="var(--accent)" />
      )}
      {project.title}
      {show && (
        <span aria-hidden="true" className="popover">
          <ProjectArt project={project} />
        </span>
      )}
    </Link>
  );
}

// Scroll only the thumbnail container, leaving the document at its current position.
function centerThumbnail(
  row: HTMLElement,
  button: HTMLElement,
  behavior: ScrollBehavior,
) {
  const horizontal = row.scrollWidth > row.clientWidth;
  row.scrollTo({
    left: horizontal
      ? button.offsetLeft + (button.offsetWidth - row.clientWidth) / 2
      : 0,
    top: horizontal
      ? 0
      : button.offsetTop + (button.offsetHeight - row.clientHeight) / 2,
    behavior,
  });
}

export function Work() {
  const [index, setIndex] = useState(0);
  const rail = useRef<HTMLDivElement>(null);
  const current = projects[index];
  useEffect(() => {
    const row = rail.current!;
    const observer = new ResizeObserver(() => {
      const active = row.querySelector<HTMLButtonElement>(
        '[aria-pressed="true"]',
      );
      if (active) centerThumbnail(row, active, 'instant');
    });
    observer.observe(row);
    return () => observer.disconnect();
  }, []);
  function select(i: number, focus = false) {
    const row = rail.current!;
    const button = row.children[i] as HTMLButtonElement;
    if (focus) button.focus({ preventScroll: true });
    centerThumbnail(
      row,
      button,
      matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth',
    );
    setIndex(i);
  }
  function navigate(e: KeyboardEvent, i: number) {
    const next: Record<string, number> = {
      ArrowUp: i - 1,
      ArrowLeft: i - 1,
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      Home: 0,
      End: projects.length - 1,
    };
    if (e.key in next) {
      e.preventDefault();
      select((next[e.key] + projects.length) % projects.length, true);
    }
  }
  return (
    <section id="projects" aria-labelledby="work-heading">
      <div className="work-heading">
        <h2 id="work-heading">Selected work</h2>
        <div>
          <span aria-hidden="true">
            {String(index + 1).padStart(2, '0')} /{' '}
            {String(projects.length).padStart(2, '0')}
          </span>
        </div>
      </div>
      <div className="gallery">
        <Link
          className="stage"
          href={'/project/' + current.id}
          scroll={false}
          aria-label={'View ' + current.title + ' details'}
        >
          <span key={current.id}>
            <ProjectArt project={current} />
          </span>
        </Link>
        <div
          ref={rail}
          className="rail"
          role="group"
          aria-label="Choose project"
        >
          {projects.map((p, i) => (
            <button
              key={p.id}
              aria-label={p.title}
              aria-pressed={i === index}
              onClick={() => select(i)}
              onKeyDown={(e) => navigate(e, i)}
            >
              <ProjectArt project={p} />
              {i === index && <span>Active</span>}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="caption" key={current.id}>
          <div>
            <h3>
              <Link href={'/project/' + current.id} scroll={false}>
                {current.title}
                <ArrowUpRight size={15} />
              </Link>
            </h3>
            {current.isPrivate && (
              <span
                className="private"
                title="Private repository"
                aria-label="Private repository"
              >
                <LockKeyhole size={13} />
                <span>Private</span>
              </span>
            )}
            <nav aria-label="Project links">
              {current.demoUrl && (
                <a
                  href={current.demoUrl}
                  aria-label={'Visit ' + current.title}
                  title="Live site"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe size={18} />
                </a>
              )}
              {!current.isPrivate && current.githubUrl && (
                <a
                  href={current.githubUrl}
                  aria-label={current.title + ' on GitHub'}
                  title="GitHub"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Mark name="github" />
                </a>
              )}
            </nav>
          </div>
          <p>{current.shortDescription}</p>
        </div>
      </div>
    </section>
  );
}
