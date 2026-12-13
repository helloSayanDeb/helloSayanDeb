'use client';

import React from 'react';
import Link from 'next/link';
import { useSite } from './SiteContext';
import { ArrowUpIcon, ArrowUpRightIcon, BrandMark } from './SiteIcons';

export function SiteFooter() {
  const { openEnquire, openCli } = useSite();

  return (
    <footer id="contact" className="sd-footer">
      <div className="sd-footer-grid">
        <div className="sd-footer-cta">
          <p className="sd-eyebrow">06 // Contact</p>
          <h2>Have a project, role, or open-source idea worth building?</h2>
          <p className="sd-footer-note">
            Open to software developer internships, full-stack collaborations,
            and interesting engineering conversations.
          </p>
          <button
            type="button"
            className="sd-btn sd-btn-primary"
            onClick={openEnquire}
          >
            Start a conversation
            <ArrowUpRightIcon />
          </button>
        </div>

        <div className="sd-footer-cols">
          <div>
            <p className="sd-eyebrow">Connect</p>
            <ul>
              <li>
                <a href="mailto:sayandeb2006@gmail.com">
                  sayandeb2006@gmail.com
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/helloSayanDeb"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  GitHub ↗
                </a>
              </li>
              <li>
                <a
                  href="https://www.linkedin.com/in/hellosayandeb"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  LinkedIn ↗
                </a>
              </li>
              <li className="sd-footer-loc">Kolkata, West Bengal, India</li>
            </ul>
          </div>

          <nav aria-label="Footer navigation">
            <p className="sd-eyebrow">Index</p>
            <ul>
              <li>
                <Link href="/#capabilities">Capabilities</Link>
              </li>
              <li>
                <Link href="/#projects">Projects</Link>
              </li>
              <li>
                <Link href="/#telemetry">Telemetry</Link>
              </li>
              <li>
                <Link href="/#journey">Journey</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
              <li>
                <Link href="/links">Links</Link>
              </li>
              <li>
                <Link href="/resume">Resume</Link>
              </li>
              <li>
                <button type="button" onClick={openCli}>
                  &gt;_ CLI Terminal
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>

      <div className="sd-colophon">
        <div className="sd-colophon-brand">
          <BrandMark size={24} />
          <span>© 2026 Sayan Deb · Software Developer</span>
        </div>

        <a
          href="#top"
          className="sd-top-link"
          onClick={(e) => {
            e.preventDefault();
            const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
          }}
        >
          Back to top
          <ArrowUpIcon />
        </a>
      </div>
    </footer>
  );
}
