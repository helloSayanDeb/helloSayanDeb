'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { usePathname } from 'next/navigation';

interface SiteContextValue {
  isEnquireOpen: boolean;
  openEnquire: () => void;
  closeEnquire: () => void;
  isCliOpen: boolean;
  openCli: () => void;
  closeCli: () => void;
  activeSection: string;
}

const SiteContext = createContext<SiteContextValue | null>(null);

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isEnquireOpen, setIsEnquireOpen] = useState(false);
  const [isCliOpen, setIsCliOpen] = useState(false);
  const [homeActiveSection, setHomeActiveSection] = useState('capabilities');

  const restoreFocusIfLost = useCallback((lastTrigger: HTMLElement | null) => {
    requestAnimationFrame(() => {
      if (
        lastTrigger &&
        document.contains(lastTrigger) &&
        (!document.activeElement || document.activeElement === document.body)
      ) {
        const style = getComputedStyle(lastTrigger);
        if (style.visibility !== 'hidden' && style.display !== 'none') {
          lastTrigger.focus();
          return;
        }
      }
      if (!document.activeElement || document.activeElement === document.body) {
        const burger = document.querySelector<HTMLElement>('.sd-burger');
        if (burger && getComputedStyle(burger).display !== 'none') {
          burger.focus();
        }
      }
    });
  }, []);

  const lastEnquireTriggerRef = React.useRef<HTMLElement | null>(null);
  const lastCliTriggerRef = React.useRef<HTMLElement | null>(null);

  const openEnquire = useCallback(() => {
    lastEnquireTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setIsEnquireOpen(true);
  }, []);

  const closeEnquire = useCallback(() => {
    setIsEnquireOpen(false);
    restoreFocusIfLost(lastEnquireTriggerRef.current);
  }, [restoreFocusIfLost]);

  const openCli = useCallback(() => {
    lastCliTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    setIsCliOpen(true);
  }, []);

  const closeCli = useCallback(() => {
    setIsCliOpen(false);
    restoreFocusIfLost(lastCliTriggerRef.current);
  }, [restoreFocusIfLost]);

  useEffect(() => {
    if (pathname !== '/') {
      return;
    }

    const sectionIds = [
      'capabilities',
      'projects',
      'telemetry',
      'journey',
      'writing',
      'contact',
    ];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) {
      return;
    }

    const updateActive = () => {
      const scrollBottom = window.innerHeight + window.scrollY;
      const docHeight = document.documentElement.scrollHeight;
      if (scrollBottom >= docHeight - 36) {
        setHomeActiveSection('contact');
        return;
      }

      const probeY = window.innerHeight * 0.35;
      let current = elements[0].id;
      for (const el of elements) {
        const rect = el.getBoundingClientRect();
        if (rect.top <= probeY) {
          current = el.id;
        }
      }
      setHomeActiveSection(current);
    };

    let raf = 0;
    const onScrollOrResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        updateActive();
      });
    };

    updateActive();
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
    };
  }, [pathname]);

  const activeSection = pathname === '/' ? homeActiveSection : '';

  return (
    <SiteContext.Provider
      value={{
        isEnquireOpen,
        openEnquire,
        closeEnquire,
        isCliOpen,
        openCli,
        closeCli,
        activeSection,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) {
    throw new Error('useSite must be used within a SiteProvider');
  }
  return ctx;
}
