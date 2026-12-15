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
      const el = document.getElementById(targetId);
      if (!el) return;
      const bottom = el.getBoundingClientRect().bottom + window.scrollY;
      const distance = Math.max(1, bottom - window.innerHeight);
      setProgress(
        Math.min(
          100,
          Math.max(0, Math.round((window.scrollY / distance) * 100)),
        ),
      );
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
    <div
      className="article-progress"
      role="progressbar"
      aria-label="Reading progress"
      aria-valuenow={progress}
      style={{ width: progress + '%' }}
    />
  );
}
