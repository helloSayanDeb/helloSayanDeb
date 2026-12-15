'use client';

import {
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react';

type Site = { isCliOpen: boolean; openCli: () => void; closeCli: () => void };
const SiteContext = createContext<Site | null>(null);

export function SiteProvider({ children }: { children: ReactNode }) {
  const [isCliOpen, setOpen] = useState(false);
  const trigger = useRef<HTMLElement | null>(null);
  function openCli() {
    trigger.current = document.activeElement as HTMLElement;
    setOpen(true);
  }
  function closeCli() {
    setOpen(false);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <SiteContext.Provider value={{ isCliOpen, openCli, closeCli }}>
      {children}
    </SiteContext.Provider>
  );
}
export function useSite() {
  const site = useContext(SiteContext);
  if (!site) throw new Error('Missing SiteProvider');
  return site;
}
