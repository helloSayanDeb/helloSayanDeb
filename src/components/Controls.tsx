'use client';

import Link from 'next/link';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { Check, Copy, Sun, Moon, FileText, ArrowUp, Mail } from 'lucide-react';
import { email, socials } from '@/data/profile';
import { copyTextToClipboard } from '@/lib/clipboard';
import { useSite } from './SiteContext';

export function Mark({ name, color }: { name: string; color?: string }) {
  if (name === 'linkedin')
    return (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="currentColor"
      >
        <path
          d="M3 2h18a1 1 0 011 1v18a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1zm2 7v10h3V9zm1.5-4.6a1.75 1.75 0 100 3.5 1.75 1.75 0 000-3.5zM10 9v10h3v-5c0-3 3.5-3.3 3.5 0v5h3v-6c0-4.5-4.5-5-6.5-2.6V9z"
          fillRule="evenodd"
        />
      </svg>
    );
  return (
    <span
      aria-hidden="true"
      className="mark"
      style={{
        backgroundColor: color || 'currentColor',
        mask: 'url(/marks/' + name + '.svg) center / contain no-repeat',
      }}
    />
  );
}

export function Theme() {
  function change(event: MouseEvent<HTMLButtonElement>) {
    const root = document.documentElement;
    const apply = () => {
      root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
      try {
        localStorage.setItem('theme', root.dataset.theme);
      } catch {}
    };
    if (
      !document.startViewTransition ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return apply();
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2,
      y = rect.top + rect.height / 2;
    const r = Math.hypot(
      Math.max(x, innerWidth - x),
      Math.max(y, innerHeight - y),
    );
    const transition = document.startViewTransition(apply);
    transition.ready
      .then(() =>
        root.animate(
          {
            clipPath: [
              'circle(0px at ' + x + 'px ' + y + 'px)',
              'circle(' + r + 'px at ' + x + 'px ' + y + 'px)',
            ],
          },
          {
            duration: 510,
            easing: 'cubic-bezier(.22,.61,.36,1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {});
  }
  return (
    <button
      className="press theme"
      onClick={change}
      aria-label="Switch color theme"
    >
      <Sun size={18} />
      <Moon size={18} />
    </button>
  );
}

export function CopyButton({
  value = email,
  label = 'Copy email',
}: {
  value?: string;
  label?: string;
}) {
  const [status, setStatus] = useState('');
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      className="press"
      aria-label={status || label}
      aria-live="polite"
      onClick={async () => {
        const ok = await copyTextToClipboard(value);
        setStatus(ok ? 'Copied!' : 'Copy failed');
        clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setStatus(''), 2000);
      }}
    >
      {status === 'Copied!' ? (
        <Check size={16} color="var(--sd-green)" />
      ) : (
        <Copy size={15} />
      )}
      {status || label}
    </button>
  );
}

export function Socials({ compact = false }: { compact?: boolean }) {
  return (
    <nav className="socials" aria-label="Social profiles">
      {Object.entries(socials).map(([name, url]) => (
        <a
          key={name}
          href={url}
          aria-label={name}
          title={name}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Mark name={name.toLowerCase()} />
          {!compact && ['GitHub', 'LinkedIn'].includes(name) && name}
        </a>
      ))}
    </nav>
  );
}
export function Actions() {
  return (
    <div className="actions">
      <Link className="press primary" href="/resume">
        <FileText size={16} />
        View resume
      </Link>
      <CopyButton />
    </div>
  );
}
export function Footer() {
  const { openCli } = useSite();
  return (
    <footer className="foot sd-print-hide" id="contact">
      <p>Open to internships and collaborations.</p>
      <div>
        <a href={'mailto:' + email}>
          <Mail size={16} />
          {email}
        </a>
        <a href="#top">
          Back to top <ArrowUp size={15} />
        </a>
      </div>
      <nav aria-label="More">
        <Link href="/blog">Blog</Link>
        <Link href="/links">Links</Link>
        <Link href="/activity">GitHub activity</Link>
        <button onClick={openCli}>CLI</button>
      </nav>
    </footer>
  );
}
