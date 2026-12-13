'use client';

import React, { useEffect, useRef } from 'react';
import type { SiteFocusStatus } from '@/types';

const MILESTONES = [
  {
    num: '01',
    span: '2023 – 2025',
    title: 'Purba Barasat Adarsha Bidyapeeth',
    subtitle: 'Higher Secondary · Science (PCMB)',
    detail:
      'Built strong fundamentals in mathematics, physics, and analytical logic—turning formal proofs into clean algorithmic programs.',
  },
  {
    num: '02',
    span: '2025 – 2029',
    title: 'Heritage Institute of Technology',
    subtitle: 'Undergraduate Engineering · Kolkata',
    detail:
      'Focused on Data Structures & Algorithms, C++, Python, TypeScript, and systems architecture while shipping software beyond coursework.',
  },
  {
    num: '03',
    span: 'Ongoing',
    title: 'Open Source & Production Systems',
    subtitle: 'Web · Tooling · Vision & Quant',
    detail:
      'Shipping Vezquill, GestureLite, ArthaDvisor, and full-stack institutional web portals with clean architecture.',
  },
];

const STATS = [
  { label: 'Projects shipped', target: 7, suffix: '', pad: true },
  { label: 'Live deployments', target: 6, suffix: '', pad: true },
  { label: 'Open-source builds', target: 5, suffix: '', pad: true },
  { label: 'Core engineering tracks', target: 3, suffix: '', pad: true },
];

function formatStat(val: number, suffix: string, pad: boolean): string {
  const numStr = pad && val < 10 ? `0${val}` : String(val);
  return `${numStr}${suffix}`;
}

const FALLBACK_FOCUS: SiteFocusStatus = {
  currentlyExploring:
    'Incremental TeX AST parsing, low-level C++ tooling, quantitative simulation & Web3 internals.',
  recentlyShipped:
    'Vezquill (LaTeX Workstation), GestureLite & ArthaDvisor v2.0.',
  source: 'local',
};

export function JourneySection({ focus = FALLBACK_FOCUS }: { focus?: SiteFocusStatus }) {
  const statRefs = useRef<Array<HTMLElement | null>>([]);

  useEffect(() => {
    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const observers: IntersectionObserver[] = [];

    statRefs.current.forEach((dd, idx) => {
      if (!dd) return;
      const item = STATS[idx];
      if (rm || typeof IntersectionObserver === 'undefined') {
        dd.textContent = formatStat(item.target, item.suffix, item.pad);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries[0]?.isIntersecting) return;
          observer.disconnect();
          const t0 = performance.now();
          const step = (now: number) => {
            const k = Math.min(1, (now - t0) / 500);
            const eased = 1 - Math.pow(1 - k, 3);
            const current = Math.round(item.target * eased);
            dd.textContent = formatStat(current, item.suffix, item.pad);
            if (k < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        },
        { threshold: 0.15 }
      );
      observer.observe(dd);
      observers.push(observer);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <section
      id="journey"
      className="sd-section"
      aria-labelledby="journey-title"
    >
      <div className="sd-sec-head">
        <div>
          <p className="sd-eyebrow">04 // Journey &amp; Notes</p>
          <h2 id="journey-title" className="sd-h2">
            Learning in public
          </h2>
        </div>
        <p className="sd-sec-desc">
          Curious about low-level mechanics, reliable web interfaces, and
          open-source craft—built consistently through iteration.
        </p>
      </div>

      <dl className="sd-currently-strip" aria-label="Current engineering focus">
        <div className="sd-currently-cell">
          <dt>
            <span className="sd-currently-dot" aria-hidden="true" />
            Currently exploring
          </dt>
          <dd>{focus.currentlyExploring}</dd>
        </div>
        <div className="sd-currently-cell">
          <dt>
            <span className="sd-currently-dot sd-currently-dot-shipped" aria-hidden="true" />
            Recently shipped
          </dt>
          <dd>{focus.recentlyShipped}</dd>
        </div>
      </dl>

      <blockquote className="sd-quote">
        <p>
          &ldquo;It&apos;s mostly Python, C++ and DSA, a lot of figuring things
          out, breaking stuff, and slowly getting it. I keep reading about Web3,
          blockchain, finance (quant), AI/ML and want to get into someday. Still
          pretty early on all of them. Hoping to contribute to open source and
          find people and projects I can actually learn from.&rdquo;
        </p>
        <cite>— Sayan Deb · Software Developer, Kolkata</cite>
      </blockquote>

      <ol className="sd-milestones">
        {MILESTONES.map((step) => (
          <li key={step.num} className="sd-milestone">
            <div className="sd-milestone-top">
              <span className="sd-milestone-num">{step.num}</span>
              <span className="sd-milestone-span">{step.span}</span>
            </div>
            <h3>{step.title}</h3>
            <p className="sd-milestone-sub">{step.subtitle}</p>
            <p className="sd-milestone-detail">{step.detail}</p>
          </li>
        ))}
      </ol>

      <dl className="sd-stats-strip" aria-label="Key portfolio metrics">
        {STATS.map((stat, idx) => (
          <div key={stat.label} className="sd-stat-cell">
            <dt>{stat.label}</dt>
            <dd
              ref={(el) => {
                statRefs.current[idx] = el;
              }}
            >
              {formatStat(stat.target, stat.suffix, stat.pad)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
