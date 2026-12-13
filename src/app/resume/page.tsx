import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import Link from 'next/link';
import type { Metadata } from 'next';
import { projects } from '@/data/projects';
import { SiteShell } from '@/components/SiteShell';
import { BlueprintDivider } from '@/components/BlueprintDivider';
import { ResumeActions } from '@/components/ResumeActions';
import { ArrowLeftIcon, ArrowUpRightIcon } from '@/components/SiteIcons';

export const metadata: Metadata = {
  title: 'Resume — Sayan Deb',
  description:
    'Curriculum Vitae of Sayan Deb — Software Developer & B.Tech Undergraduate at Heritage Institute of Technology, Kolkata.',
};

const SKILL_GROUPS = [
  {
    label: 'Languages',
    items: ['TypeScript', 'JavaScript', 'C++', 'C', 'Python', 'Kotlin', 'SQL'],
  },
  {
    label: 'Web & UI Systems',
    items: ['Next.js', 'React', 'Tailwind CSS', 'Framer Motion', 'CodeMirror', 'HTML5 Canvas'],
  },
  {
    label: 'Systems, Vision & Quant',
    items: ['TensorFlow.js', 'MediaPipe', 'WebGL', 'Web Crypto', 'BLE GATT', 'TeX Live'],
  },
  {
    label: 'Tooling & Deployment',
    items: ['Git', 'Vercel', 'Static SSG', 'Node.js'],
  },
];

function findLocalResumePdf(): string | null {
  const candidates = [
    'resume.pdf',
    'Sayan_Deb_Resume.pdf',
    'sayan-deb-resume.pdf',
  ];
  for (const file of candidates) {
    const abs = path.join(process.cwd(), 'public', file);
    if (fs.existsSync(abs)) {
      return `/${file}`;
    }
  }
  return null;
}

export default function ResumePage() {
  const pdfHref = findLocalResumePdf();
  const featuredProjects = projects.slice(0, 5);

  return (
    <SiteShell>
      <section className="sd-subhero" aria-labelledby="resume-title">
        <div className="sd-subhero-top sd-print-hide">
          <Link href="/" className="sd-text-link">
            <ArrowLeftIcon />
            Back to portfolio
          </Link>
          <span className="sd-badge">Curriculum Vitae</span>
        </div>

        <p className="sd-eyebrow" style={{ marginTop: '20px' }}>
          <span className="sd-dot-pulse" aria-hidden="true" />
          Curriculum Vitae // Kolkata, West Bengal, India
        </p>

        <h1 id="resume-title" className="sd-subhero-title">
          Sayan Deb
          <br />
          <span>Software Developer.</span>
        </h1>

        <p className="sd-lead sd-subhero-lead">
          Engineering undergraduate (2025–2029) building full-stack TypeScript
          web platforms, reactive math/AST tooling, real-time computer vision
          pipelines, and quantitative simulation engines.
        </p>

        <div className="sd-resume-contact-strip">
          <a href="mailto:sayandeb2006@gmail.com">sayandeb2006@gmail.com</a>
          <span>·</span>
          <a
            href="https://github.com/helloSayanDeb"
            target="_blank"
            rel="noopener noreferrer"
          >
            github.com/helloSayanDeb
          </a>
          <span>·</span>
          <a
            href="https://www.linkedin.com/in/hellosayandeb"
            target="_blank"
            rel="noopener noreferrer"
          >
            linkedin.com/in/hellosayandeb
          </a>
        </div>

        <ResumeActions pdfHref={pdfHref} />
      </section>

      <BlueprintDivider fig="FIG. C01" label="EDUCATION // ACADEMIC TRACK" />

      <section className="sd-section" aria-label="Education">
        <p className="sd-eyebrow">01 // Education</p>
        <div className="sd-resume-grid">
          <article className="sd-resume-card">
            <div className="sd-resume-card-head">
              <h3>Heritage Institute of Technology, Kolkata</h3>
              <span className="sd-mono-id">2025 – 2029</span>
            </div>
            <p className="sd-resume-sub">
              Undergraduate B.Tech Engineering · Kolkata, India
            </p>
            <p className="sd-resume-body">
              Coursework &amp; independent systems practice in Data Structures &amp;
              Algorithms, C++, Python, TypeScript, and software architecture.
            </p>
          </article>

          <article className="sd-resume-card">
            <div className="sd-resume-card-head">
              <h3>Purba Barasat Adarsha Bidyapeeth</h3>
              <span className="sd-mono-id">2023 – 2025</span>
            </div>
            <p className="sd-resume-sub">
              Higher Secondary · Science (PCMB)
            </p>
            <p className="sd-resume-body">
              Focused on calculus, linear mechanics, probability, and algorithmic
              problem solving.
            </p>
          </article>
        </div>
      </section>

      <BlueprintDivider fig="FIG. C02" label="STACK // LANGUAGES & SYSTEMS" />

      <section className="sd-section" aria-label="Technical Skills">
        <p className="sd-eyebrow">02 // Technical Stack</p>
        <div className="sd-resume-skills">
          {SKILL_GROUPS.map((group) => (
            <div key={group.label} className="sd-resume-skill-cell">
              <h3>{group.label}</h3>
              <div className="sd-stack">
                {group.items.map((item) => (
                  <span key={item} className="sd-stack-tag">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      <BlueprintDivider fig="FIG. C03" label="SHIPPED // SELECTED PROJECTS" />

      <section className="sd-section" aria-label="Selected Projects">
        <div className="sd-sec-head sd-sec-head-wrap">
          <div>
            <p className="sd-eyebrow">03 // Shipped Systems</p>
            <h2 className="sd-h2">Selected engineering work</h2>
          </div>
          <Link href="/#projects" className="sd-text-link sd-print-hide">
            View all 7 dossiers
            <ArrowUpRightIcon />
          </Link>
        </div>

        <div className="sd-resume-projects">
          {featuredProjects.map((proj) => (
            <article key={proj.id} className="sd-resume-proj">
              <div className="sd-resume-proj-top">
                <div>
                  <span className="sd-mono-id">
                    {proj.projectNumber} · {proj.category} · {proj.year}
                  </span>
                  <h3>{proj.title}</h3>
                </div>
                <span className="sd-badge">{proj.status}</span>
              </div>
              <p className="sd-resume-body">{proj.shortDescription}</p>
              <p className="sd-resume-arch">
                <strong>Architecture:</strong> {proj.architectureNote}
              </p>
              <div className="sd-resume-proj-foot">
                <span className="sd-mono-id">{proj.techStack.join(' · ')}</span>
                <Link
                  href={`/project/${proj.id}`}
                  className="sd-text-link sd-print-hide"
                >
                  Inspect dossier
                  <ArrowUpRightIcon />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
