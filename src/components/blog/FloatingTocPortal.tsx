'use client';

import React, {
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import type { BlogTocItem } from '@/types';
import { ChevronDownIcon, CloseIcon } from '@/components/SiteIcons';

const subscribeNoop = () => () => {};
const getClientSnapshot = () => true;
const getServerSnapshot = () => false;

interface FloatingTocPortalProps {
  toc: BlogTocItem[];
  title: string;
  targetId?: string;
}

export function FloatingTocPortal({
  toc,
  title,
  targetId = 'article-body',
}: FloatingTocPortalProps) {
  const drawerId = useId();
  const mounted = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot
  );
  const [isOpen, setIsOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(toc[0]?.id || '');
  const [progressPct, setProgressPct] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!mounted) return;
    let raf = 0;

    const syncScroll = () => {
      raf = 0;
      const scrollBottom = window.innerHeight + window.scrollY;
      const atDocBottom =
        scrollBottom >= document.documentElement.scrollHeight - 28;

      const bodyEl = document.getElementById(targetId);
      if (bodyEl) {
        if (atDocBottom) {
          setProgressPct(100);
        } else {
          const rect = bodyEl.getBoundingClientRect();
          const total = Math.max(120, bodyEl.offsetHeight - window.innerHeight * 0.35);
          const passed = window.innerHeight * 0.35 - rect.top;
          const pct = Math.min(100, Math.max(0, Math.round((passed / total) * 100)));
          setProgressPct(pct);
        }
      }

      if (toc.length === 0) return;
      if (atDocBottom) {
        setActiveId(toc[toc.length - 1].id);
        return;
      }

      let current = toc[0].id;
      for (const item of toc) {
        const headingEl = document.getElementById(item.id);
        if (!headingEl) continue;
        if (headingEl.getBoundingClientRect().top <= 148) {
          current = item.id;
        }
      }
      setActiveId(current);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(syncScroll);
    };

    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [mounted, targetId, toc]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen]);

  if (!mounted || toc.length === 0) return null;

  const activeItem = toc.find((item) => item.id === activeId) ?? toc[0];

  const handleSelectHeading = (id: string) => {
    setIsOpen(false);
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'start' });
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', `#${id}`);
      }
    }
  };

  return createPortal(
    <div ref={containerRef} className="sd-toc-portal">
      {isOpen && (
        <nav
          id={drawerId}
          className="sd-toc-drawer"
          aria-label="Table of contents"
        >
          <div className="sd-toc-drawer-head">
            <div>
              <span className="sd-eyebrow">Index // {toc.length} Sections</span>
              <p className="sd-toc-drawer-title">{title}</p>
            </div>
            <button
              type="button"
              className="sd-toc-close"
              aria-label="Close table of contents"
              onClick={() => {
                setIsOpen(false);
                triggerRef.current?.focus();
              }}
            >
              <CloseIcon />
            </button>
          </div>
          <ol className="sd-toc-list">
            {toc.map((item, idx) => {
              const isActive = item.id === activeId;
              return (
                <li
                  key={item.id}
                  className={`sd-toc-item sd-toc-lvl-${item.level} ${
                    isActive ? 'is-active' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleSelectHeading(item.id)}
                    aria-current={isActive ? 'location' : undefined}
                  >
                    <span className="sd-toc-idx">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="sd-toc-label">{item.text}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>
      )}

      <button
        ref={triggerRef}
        type="button"
        className={`sd-toc-pill ${isOpen ? 'is-open' : ''}`}
        aria-expanded={isOpen}
        aria-controls={drawerId}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className="sd-toc-pill-dot" aria-hidden="true" />
        <span className="sd-toc-pill-tag">TOC</span>
        <span className="sd-toc-pill-current">{activeItem?.text}</span>
        <span className="sd-toc-pill-pct">{progressPct}%</span>
        <ChevronDownIcon className="sd-toc-pill-chev" />
      </button>
    </div>,
    document.body
  );
}
