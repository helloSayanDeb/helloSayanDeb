'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import {
  ArrowDownIcon,
  ArrowUpRightIcon,
  CheckIcon,
  CopyIcon,
} from './SiteIcons';
import { copyTextToClipboard } from '@/lib/clipboard';
import { HeroWireframe } from './WireframeVisuals';

const CLONE_CMD = 'git clone https://github.com/helloSayanDeb/latex-editor.git';

const FOCUS_LINES = [
  'Sub-second local-first TeX compilation & PDF sync in Vezquill',
  'Real-time TensorFlow.js & MediaPipe vision in GestureLite',
  'Zero-login AES-GCM quant & mutual fund lab in ArthaDvisor',
  'Next.js & TypeScript web platforms + nRF52840 I2C schematic tooling',
];

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

function formatIstClock(date: Date): string {
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date);
}

export function HeroSection() {
  const mounted = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
  const [now, setNow] = useState<Date | null>(null);
  const [focusIdx, setFocusIdx] = useState(0);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setNow(new Date());
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let focusTimer: number | undefined;
    if (!rm) {
      focusTimer = window.setInterval(() => {
        setFocusIdx((prev) => (prev + 1) % FOCUS_LINES.length);
      }, 4200);
    }

    return () => {
      window.clearInterval(clockTimer);
      if (focusTimer !== undefined) {
        window.clearInterval(focusTimer);
      }
    };
  }, []);

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(CLONE_CMD);
    setCopyState(ok ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 1800);
  };

  const istString = mounted && now ? formatIstClock(now) : '--:--:--';

  return (
    <section className="sd-hero" aria-labelledby="hero-title">
      <div className="sd-hero-grid">
        <div className="sd-hero-copy">
          <div className="sd-hero-meta-row">
            <p className="sd-eyebrow">
              <span className="sd-dot-pulse" aria-hidden="true" />
              Software Developer · Kolkata, India
            </p>
            <span
              className="sd-ist-clock"
              aria-label="Current local time in Kolkata, India Standard Time"
            >
              <span className="sd-ist-zone">IST</span>
              <time suppressHydrationWarning>{istString}</time>
            </span>
          </div>

          <h1 id="hero-title">
            Building fast,
            <br />
            <span>dependable software.</span>
          </h1>

          <p className="sd-lead">
            I&apos;m Sayan Deb — a software developer working across full-stack
            TypeScript, C++, Python, computer vision, and quantitative modeling.
            Focused on turning complex systems into clean, fast tools.
          </p>

          <div className="sd-hero-focus" aria-live="polite">
            <span className="sd-hero-focus-tag">FOCUS</span>
            <span key={focusIdx} className="sd-hero-focus-text">
              {FOCUS_LINES[focusIdx]}
            </span>
          </div>

          <div className="sd-hero-ctas">
            <a href="#projects" className="sd-btn sd-btn-primary">
              Explore Projects
              <ArrowDownIcon />
            </a>
            <a
              href="https://github.com/helloSayanDeb"
              target="_blank"
              rel="noopener noreferrer"
              className="sd-btn sd-btn-ghost"
            >
              GitHub
              <ArrowUpRightIcon />
            </a>
            <a
              href="https://www.linkedin.com/in/hellosayandeb"
              target="_blank"
              rel="noopener noreferrer"
              className="sd-btn sd-btn-ghost"
            >
              LinkedIn
              <ArrowUpRightIcon />
            </a>
          </div>

          <div className="sd-clone-bar" aria-label="Quick repository clone command">
            <span className="sd-clone-prompt" aria-hidden="true">
              $
            </span>
            <code>{CLONE_CMD}</code>
            <button
              type="button"
              className="sd-clone-copy"
              onClick={handleCopy}
              aria-label="Copy git clone command"
            >
              {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
              <span>
                {copyState === 'copied'
                  ? 'Copied'
                  : copyState === 'failed'
                  ? 'Unavailable'
                  : 'Copy'}
              </span>
            </button>
          </div>
        </div>

        <div className="sd-hero-art-col">
          <HeroWireframe />
          <p className="sd-hero-caption">
            <span className="sd-hint-fine">
              Move pointer across diagram to inspect node coordinates
            </span>
            <span className="sd-hint-coarse">
              Tap diagram to inspect node coordinates
            </span>
          </p>
        </div>
      </div>
    </section>
  );
}
