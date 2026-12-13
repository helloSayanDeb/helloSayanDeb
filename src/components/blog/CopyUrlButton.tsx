'use client';

import React, { useState } from 'react';
import { copyTextToClipboard } from '@/lib/clipboard';
import { CheckIcon, CopyIcon } from '@/components/SiteIcons';

export function CopyUrlButton({ label = 'Copy link' }: { label?: string }) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle'
  );

  const handleCopy = async () => {
    const href = typeof window !== 'undefined' ? window.location.href : '';
    if (!href) return;
    const ok = await copyTextToClipboard(href);
    setCopyState(ok ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 1800);
  };

  return (
    <button
      type="button"
      className="sd-btn sd-btn-ghost sd-btn-sm"
      onClick={handleCopy}
      aria-label="Copy article URL to clipboard"
    >
      {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
      <span>
        {copyState === 'copied'
          ? 'Link copied'
          : copyState === 'failed'
          ? 'Unavailable'
          : label}
      </span>
    </button>
  );
}
