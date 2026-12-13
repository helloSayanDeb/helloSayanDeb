'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSite } from './SiteContext';
import { ArrowUpRightIcon, BrandMark } from './SiteIcons';

const NAV_LINKS = [
  { href: '/#capabilities', id: 'capabilities', label: 'Capabilities', isRoute: false },
  { href: '/#projects', id: 'projects', label: 'Projects', isRoute: false },
  { href: '/#telemetry', id: 'telemetry', label: 'Telemetry', isRoute: false },
  { href: '/#journey', id: 'journey', label: 'Journey', isRoute: false },
  { href: '/blog', id: 'blog', label: 'Blog', isRoute: true },
  { href: '/#contact', id: 'contact', label: 'Contact', isRoute: false },
] as const;

const WORDMARK_CHARS = 'Sayan Deb'.split('');

export function SiteHeader() {
  const pathname = usePathname();
  const { activeSection, openEnquire, openCli } = useSite();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerTop, setDrawerTop] = useState(65);
  const hdrRef = useRef<HTMLElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const syncDrawerTop = () => {
      if (hdrRef.current) {
        setDrawerTop(Math.round(hdrRef.current.getBoundingClientRect().bottom));
      }
    };

    const mql = window.matchMedia('(min-width: 860px)');
    const onBreakpoint = (e: MediaQueryListEvent) => {
      if (e.matches) {
        setMenuOpen(false);
      }
    };
    mql.addEventListener('change', onBreakpoint);

    if (menuOpen) {
      syncDrawerTop();
      window.addEventListener('resize', syncDrawerTop);
    }

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        setMenuOpen(false);
        burgerRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      mql.removeEventListener('change', onBreakpoint);
      window.removeEventListener('resize', syncDrawerTop);
      window.removeEventListener('keydown', onKey);
    };
  }, [menuOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: (typeof NAV_LINKS)[number],
    closeMenu = false
  ) => {
    if (closeMenu) setMenuOpen(false);
    if (!item.isRoute && pathname === '/') {
      const target = document.getElementById(item.id);
      if (target) {
        e.preventDefault();
        const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        target.scrollIntoView({ behavior: rm ? 'auto' : 'smooth' });
        window.history.replaceState(null, '', `#${item.id}`);
      }
    }
  };

  const isNavItemActive = (item: (typeof NAV_LINKS)[number]) => {
    if (item.isRoute) {
      return pathname === item.href || pathname.startsWith(`${item.href}/`);
    }
    return pathname === '/' && activeSection === item.id;
  };

  return (
    <>
      <header ref={hdrRef} className={`sd-hdr ${menuOpen ? 'sd-menu-open' : ''}`}>
        <div className="sd-hdr-in">
          <Link
            href="/"
            className="sd-logo"
            aria-label="Sayan Deb, portfolio home"
            onClick={(e) => {
              setMenuOpen(false);
              if (pathname === '/') {
                e.preventDefault();
                const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                window.scrollTo({ top: 0, behavior: rm ? 'auto' : 'smooth' });
                window.history.replaceState(null, '', '/');
              }
            }}
          >
            <BrandMark size={32} />
            <span>
              <b>
                <span className="sd-sr-only">Sayan Deb</span>
                <span className="sd-wordmark" aria-hidden="true">
                  {WORDMARK_CHARS.map((ch, idx) => (
                    <span
                      key={idx}
                      className="sd-wm-char"
                      style={{ '--char-i': idx } as React.CSSProperties}
                    >
                      {ch === ' ' ? '\u00A0' : ch}
                    </span>
                  ))}
                </span>
              </b>
              <small>Software Developer</small>
            </span>
          </Link>

          <nav className="sd-nav" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.id}
                href={item.href}
                className={isNavItemActive(item) ? 'sd-cur' : undefined}
                onClick={(e) => handleNavClick(e, item)}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="sd-hdr-actions">
            <button
              type="button"
              className="sd-cli-btn"
              onClick={openCli}
              aria-label="Open interactive CLI terminal"
            >
              &gt;_ CLI
            </button>
            <button
              type="button"
              className="sd-btn sd-btn-primary sd-btn-cta"
              onClick={openEnquire}
            >
              Get in touch
              <ArrowUpRightIcon />
            </button>
            <button
              ref={burgerRef}
              type="button"
              className="sd-burger"
              aria-expanded={menuOpen}
              aria-controls="sd-mobile-nav"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
            >
              <span />
            </button>
          </div>
        </div>
      </header>

      <nav
        id="sd-mobile-nav"
        className={`sd-mnav ${menuOpen ? 'sd-menu-open' : ''}`}
        style={{ top: `${drawerTop}px` }}
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
      >
        <div className="sd-mnav-links">
          {NAV_LINKS.map((item, idx) => (
            <Link
              key={item.id}
              href={item.href}
              className={`sd-ml ${isNavItemActive(item) ? 'sd-ml-cur' : ''}`}
              onClick={(e) => handleNavClick(e, item, true)}
            >
              <span>0{idx + 1}</span>
              {item.label}
            </Link>
          ))}
        </div>

        <div className="sd-mnav-actions">
          <button
            type="button"
            className="sd-btn sd-btn-ghost"
            onClick={() => {
              setMenuOpen(false);
              openCli();
            }}
          >
            &gt;_ Open Interactive CLI
          </button>
          <button
            type="button"
            className="sd-btn sd-btn-primary"
            onClick={() => {
              setMenuOpen(false);
              openEnquire();
            }}
          >
            Get in touch
            <ArrowUpRightIcon />
          </button>
        </div>
      </nav>
    </>
  );
}
