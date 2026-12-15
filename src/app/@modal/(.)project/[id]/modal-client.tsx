'use client';

import React, { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import type { Project } from '@/types';
import { ProjectStory } from '@/components/ProjectStory';

export function ProjectModalClient({ project }: { project: Project }) {
  const router = useRouter();
  const syncTimerRef = useRef<number | null>(null);

  const scheduleModalSlotSync = useCallback(() => {
    if (syncTimerRef.current !== null) {
      window.clearTimeout(syncTimerRef.current);
    }
    syncTimerRef.current = window.setTimeout(() => {
      syncTimerRef.current = null;
      if (window.location.pathname === '/') {
        router.replace('/', { scroll: false });
      }
    }, 60);
  }, [router]);

  useEffect(() => {
    const onPopState = () => {
      if (window.location.pathname === '/') {
        scheduleModalSlotSync();
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (syncTimerRef.current !== null) {
        window.clearTimeout(syncTimerRef.current);
      }
    };
  }, [scheduleModalSlotSync]);

  const handleClose = useCallback(() => {
    router.back();
    scheduleModalSlotSync();
  }, [router, scheduleModalSlotSync]);

  return <ProjectStory project={project} onClose={handleClose} />;
}
