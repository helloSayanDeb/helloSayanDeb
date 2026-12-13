'use client';

import React, { useEffect, useState } from 'react';

export function ReadingProgressBar({
  targetId = 'article-body',
}: {
  targetId?: string;
}) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const scrollBottom = window.innerHeight + window.scrollY;
      if (scrollBottom >= document.documentElement.scrollHeight - 28) {
        setProgress(100);
        return;
      }
      const el = document.getElementById(targetId);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(120, el.offsetHeight - window.innerHeight * 0.35);
      const passed = window.innerHeight * 0.35 - rect.top;
      const pct = Math.min(100, Math.max(0, (passed / total) * 100));
      setProgress(Math.round(pct));
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [targetId]);

  return (
    <div className="sd-read-progress" aria-hidden="true">
      <div
        className="sd-read-progress-bar"
        style={{ transform: `scaleX(${progress / 100})` }}
      />
    </div>
  );
}
