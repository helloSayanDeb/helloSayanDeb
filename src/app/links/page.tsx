import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { projects } from '@/data/projects';
import { SiteShell } from '@/components/SiteShell';
import { BlueprintDivider } from '@/components/BlueprintDivider';
import { LinksQuickActions } from '@/components/LinksQuickActions';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpRightIcon,
  LockIcon,
} from '@/components/SiteIcons';

export const metadata: Metadata = {
  title: 'Links & Endpoints — Sayan Deb',
  description:
    'Central directory of Sayan Deb profiles, engineering blog, resume, and live production deployments.',
};

const CORE_ENDPOINTS = [
  {
    num: '01',
    label: 'Portfolio Home',
    sub: 'Full-stack work, GitHub telemetry & dossiers',
    href: '/',
    external: false,
    tag: 'ROUTE',
  },
  {
    num: '02',
    label: 'Engineering Blog',
    sub: 'Systems notes, KaTeX math write-ups & build logs',
    href: '/blog',
    external: false,
    tag: 'JOURNAL',
  },
  {
    num: '03',
    label: 'Resume / CV',
    sub: 'Education, technical stack & printable sheet',
    href: '/resume',
    external: false,
    tag: 'CV',
  },
  {
    num: '04',
    label: 'GitHub (@helloSayanDeb)',
    sub: 'Open-source repositories & commit activity',
    href: 'https://github.com/helloSayanDeb',
    external: true,
    tag: 'CODE',
  },
  {
    num: '05',
    label: 'LinkedIn (in/hellosayandeb)',
    sub: 'Professional background & internship inquiries',
    href: 'https://www.linkedin.com/in/hellosayandeb',
    external: true,
    tag: 'NETWORK',
  },
];

export default function LinksPage() {
  return (
    <SiteShell>
      <section className="sd-subhero" aria-labelledby="links-title">
        <div className="sd-subhero-top">
          <Link href="/" className="sd-text-link">
            <ArrowLeftIcon />
            Back to portfolio
          </Link>
          <span className="sd-badge">Directory // Kolkata, IN</span>
        </div>

        <p className="sd-eyebrow" style={{ marginTop: '20px' }}>
          <span className="sd-dot-pulse" aria-hidden="true" />
          Endpoints // Direct Channels &amp; Live Builds
        </p>

        <h1 id="links-title" className="sd-subhero-title">
          Sayan Deb,
          <br />
          <span>all links &amp; builds.</span>
        </h1>

        <p className="sd-lead sd-subhero-lead">
          Software developer at Heritage Institute of Technology, Kolkata. Jump
          directly to source repositories, live production deployments, or
          reach out.
        </p>

        <LinksQuickActions />
      </section>

      <BlueprintDivider fig="FIG. L01" label="PRIMARY // PROFILES & ROUTES" />

      <section className="sd-section" aria-label="Core profile and route links">
        <div className="sd-sec-head">
          <div>
            <p className="sd-eyebrow">01 // Primary Channels</p>
            <h2 className="sd-h2">Profiles &amp; internal routes</h2>
          </div>
          <p className="sd-sec-desc">
            Verified social profiles, writing archive, structured CV, and
            deployment links.
          </p>
        </div>

        <ul className="sd-links-list">
          {CORE_ENDPOINTS.map((item) => (
            <li key={item.num}>
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sd-link-row"
                >
                  <div className="sd-link-row-left">
                    <span className="sd-mono-id">{item.num}</span>
                    <div>
                      <strong>{item.label}</strong>
                      <p>{item.sub}</p>
                    </div>
                  </div>
                  <div className="sd-link-row-right">
                    <span className="sd-badge">{item.tag}</span>
                    <ArrowUpRightIcon />
                  </div>
                </a>
              ) : (
                <Link href={item.href} className="sd-link-row">
                  <div className="sd-link-row-left">
                    <span className="sd-mono-id">{item.num}</span>
                    <div>
                      <strong>{item.label}</strong>
                      <p>{item.sub}</p>
                    </div>
                  </div>
                  <div className="sd-link-row-right">
                    <span className="sd-badge">{item.tag}</span>
                    <ArrowRightIcon />
                  </div>
                </Link>
              )}
            </li>
          ))}
        </ul>
      </section>

      <BlueprintDivider fig="FIG. L02" label="DEPLOYMENTS // LIVE SYSTEMS" />

      <section className="sd-section" aria-label="Shipped project links">
        <div className="sd-sec-head">
          <div>
            <p className="sd-eyebrow">02 // Live Deployments</p>
            <h2 className="sd-h2">Shipped applications</h2>
          </div>
          <p className="sd-sec-desc">
            Direct links to active production applications and architecture
            dossiers.
          </p>
        </div>

        <ul className="sd-links-list">
          {projects.map((proj) => {
            const hasLive = Boolean(
              proj.demoUrl && !proj.demoUrl.includes('github')
            );
            return (
              <li key={proj.id}>
                <div className="sd-link-row sd-link-row-split">
                  <div className="sd-link-row-left">
                    <span className="sd-mono-id">{proj.projectNumber}</span>
                    <div>
                      <strong>{proj.title}</strong>
                      <p>{proj.shortDescription}</p>
                    </div>
                  </div>
                  <div className="sd-link-row-actions">
                    <Link
                      href={`/project/${proj.id}`}
                      className="sd-btn sd-btn-ghost sd-btn-sm"
                    >
                      Dossier
                    </Link>
                    {hasLive && proj.demoUrl ? (
                      <a
                        href={proj.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sd-btn sd-btn-primary sd-btn-sm"
                      >
                        Live
                        <ArrowUpRightIcon />
                      </a>
                    ) : proj.isPrivate ? (
                      <span className="sd-badge">
                        <LockIcon /> Private
                      </span>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </SiteShell>
  );
}
