import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { email, socials } from '@/data/profile';
import Link from 'next/link';
import type { Metadata } from 'next';
import { projects } from '@/data/projects';
import { SiteShell } from '@/components/SiteShell';
import { ResumeActions } from '@/components/ResumeActions';

export const metadata: Metadata = {
  title: 'Resume — Sayan Deb',
  description:
    'Curriculum Vitae of Sayan Deb — Software Developer & B.Tech Undergraduate at Heritage Institute of Technology, Kolkata.',
};

const SKILL_GROUPS = [
  {
    label: 'Programming',
    items: ['TypeScript', 'JavaScript', 'C++', 'C', 'Python', 'Kotlin', 'SQL'],
  },
  {
    label: 'Web & UI Systems',
    items: [
      'Next.js',
      'NestJS',
      'React',
      'Tailwind CSS',
      'Framer Motion',
      'CodeMirror',
      'HTML5 Canvas',
    ],
  },
  {
    label: 'Systems, Vision & Quant',
    items: [
      'TensorFlow.js',
      'MediaPipe',
      'WebGL',
      'Web Crypto',
      'BLE GATT',
      'TeX Live',
    ],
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

const work = [
  {
    id: 1,
    dates: 'Oct – Dec 2026',
    summary:
      'Built a local LaTeX editor with sub-second compilation, synchronized source and PDF views, a visual table editor and one-command setup for Windows, macOS and Linux.',
  },
  {
    id: 3,
    dates: 'Aug 2025 – Nov 2026',
    summary:
      'Developed a 72-tool research suite for Indian mutual funds and SIFs. Built rolling return analysis, portfolio overlap checks and retirement simulations with local statement processing.',
  },
  {
    id: 2,
    dates: '2025',
    summary:
      'Mapped 21 hand landmarks to lamp controls in a browser. Ran hand tracking on the device using MediaPipe and TensorFlow.js with WebGL acceleration.',
  },
  {
    id: 4,
    dates: '2025',
    summary:
      'Built an Android companion for biomedical sensors. Used Kotlin coroutines to buffer Bluetooth packets, filter signals and recover dropped connections.',
  },
  {
    id: 7,
    dates: '2025',
    summary:
      'Created a canvas editor for nRF52840 and XIAO BLE circuits with interactive pin wiring, I²C bus simulation and design rule checks.',
  },
];
export default function ResumePage() {
  const pdfHref = findLocalResumePdf();
  return (
    <SiteShell>
      <ResumeActions pdfHref={pdfHref} />
      <article className="cv">
        <header>
          <h1>Sayan Deb</h1>
          <strong>Software Developer · Kolkata, India</strong>
          <div>
            <a href={'mailto:' + email}>{email}</a>
            <a href={socials.GitHub}>github.com/helloSayanDeb</a>
            <a href={socials.LinkedIn}>linkedin.com/in/hellosayandeb</a>
          </div>
        </header>
        <p>
          Electronics and communication engineering student building developer
          tools and browser applications. I work with TypeScript, Python and
          C++, with a focus on local processing and interactive systems.
        </p>
        <h2>Education</h2>
        <h3>
          Heritage Institute of Technology, Kolkata{' '}
          <time>Sep 2025 – Sep 2029</time>
        </h3>
        <p>B.Tech in Electronics &amp; Communication Engineering</p>
        <h3>
          Purba Barasat Adarsha Bidyapeeth <time>2023 – 2025</time>
        </h3>
        <p>Higher Secondary · Physics, Chemistry, Mathematics and Biology</p>
        <h2>Technical skills</h2>
        {SKILL_GROUPS.map((group) => (
          <p key={group.label}>
            <b>{group.label}</b> · {group.items.join(', ')}
          </p>
        ))}
        <h2>Selected projects</h2>
        {work.map(({ id, dates, summary }) => {
          const p = projects.find((project) => project.id === id)!;
          return (
            <section key={p.id}>
              <h3>
                <span>
                  <Link className="sd-print-hide" href={'/project/' + p.id}>
                    {p.title}
                  </Link>
                  <a
                    className="print-link"
                    href={'https://debsayan.vercel.app/project/' + p.id}
                  >
                    {p.title}
                  </a>
                </span>
                <time>{dates}</time>
              </h3>
              <p>{summary}</p>
              <small>
                {p.techStack
                  .filter((item) => item !== 'MIT License')
                  .join(' · ')}
              </small>
            </section>
          );
        })}
        <h2>Languages</h2>
        <p>
          Bengali (native) · English (professional working proficiency) · Hindi
          (limited working proficiency)
        </p>
        <Link className="sd-print-hide" href="/#projects">
          All seven projects ↗
        </Link>
      </article>
    </SiteShell>
  );
}
