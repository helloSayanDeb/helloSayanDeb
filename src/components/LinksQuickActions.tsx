'use client';

import React, { useState } from 'react';
import { copyTextToClipboard } from '@/lib/clipboard';
import { useSite } from './SiteContext';
import { ArrowUpRightIcon, CheckIcon, CopyIcon } from './SiteIcons';

const EMAIL = 'sayandeb2006@gmail.com';

export function LinksQuickActions() {
  const { openEnquire, openCli } = useSite();
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle'
  );

  const handleCopyEmail = async () => {
    const ok = await copyTextToClipboard(EMAIL);
    setCopyState(ok ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 1800);
  };

  return (
    <div className="sd-links-actions">
      <button
        type="button"
        className="sd-btn sd-btn-primary"
        onClick={openEnquire}
      >
        Send an Inquiry
        <ArrowUpRightIcon />
      </button>
      <button
        type="button"
        className="sd-btn sd-btn-ghost"
        onClick={handleCopyEmail}
        aria-label="Copy email address"
      >
        {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
        <span>
          {copyState === 'copied'
            ? 'Copied Email'
            : copyState === 'failed'
            ? 'Clipboard unavailable'
            : EMAIL}
        </span>
      </button>
      <button
        type="button"
        className="sd-btn sd-btn-ghost"
        onClick={openCli}
      >
        &gt;_ Interactive CLI
      </button>
    </div>
  );
}
