import Link from 'next/link';
import {
  ArrowUpRight,
  BookOpen,
  FileText,
  Activity,
  Mail,
  Globe,
  LockKeyhole,
} from 'lucide-react';
import { projects } from '@/data/projects';
import { SiteShell } from '@/components/SiteShell';
import { Mark, CopyButton } from '@/components/Controls';
import { email, socials } from '@/data/profile';
export const metadata = { title: 'Links — Sayan Deb' };

export default function Links() {
  return (
    <SiteShell>
      <section className="contact-book">
        <h1>Links</h1>
        <div className="frost">
          <div className="book-row">
            <a href={'mailto:' + email}>
              <Mail size={17} />
              {email}
            </a>
            <CopyButton />
          </div>
          {Object.entries(socials).map(([label, url]) => (
            <div className="book-row" key={label}>
              <a href={url}>
                <Mark name={label.toLowerCase()} />
                {label}
              </a>
              <a href={url} aria-label={'Open ' + label + ' profile'}>
                @{url.split('/').pop()} <ArrowUpRight size={15} />
              </a>
            </div>
          ))}
        </div>
        <nav className="route-list">
          <Link href="/resume">
            <FileText size={16} />
            Resume
          </Link>
          <Link href="/blog">
            <BookOpen size={16} />
            Blog
          </Link>
          <Link href="/activity">
            <Activity size={16} />
            GitHub activity
          </Link>
        </nav>
        <h2>Projects</h2>
        <div className="frost">
          {projects.map((p) => (
            <div className="book-row" key={p.id}>
              <Link href={'/project/' + p.id}>{p.title}</Link>
              {p.isPrivate && (
                <small title="Private repository">
                  <LockKeyhole size={13} /> Private
                </small>
              )}
              {p.demoUrl && (
                <a href={p.demoUrl} aria-label={'Visit ' + p.title}>
                  <Globe size={16} />
                  Live
                </a>
              )}
              {!p.isPrivate && p.githubUrl && (
                <a href={p.githubUrl} aria-label={p.title + ' on GitHub'}>
                  <Mark name="github" />
                  GitHub
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </SiteShell>
  );
}
