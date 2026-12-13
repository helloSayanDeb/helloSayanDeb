'use client';

import React, { useState } from 'react';
import { copyTextToClipboard } from '@/lib/clipboard';
import { CheckIcon, CopyIcon } from '@/components/SiteIcons';

interface CodeBlockProps {
  language?: string;
  filename?: string;
  rawCode?: string;
  children: React.ReactNode;
}

export function CodeBlock({
  language = 'text',
  filename,
  rawCode,
  children,
}: CodeBlockProps) {
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>(
    'idle'
  );

  const handleCopy = async () => {
    const text = rawCode || '';
    if (!text) return;
    const ok = await copyTextToClipboard(text);
    setCopyState(ok ? 'copied' : 'failed');
    setTimeout(() => setCopyState('idle'), 1800);
  };

  return (
    <div className="sd-codeblock">
      <div className="sd-codeblock-head">
        <div className="sd-codeblock-meta">
          <span className="sd-codeblock-lang">{language}</span>
          {filename && <span className="sd-codeblock-file">{filename}</span>}
        </div>
        {rawCode !== undefined && rawCode.length > 0 && (
          <button
            type="button"
            className="sd-codeblock-copy"
            onClick={handleCopy}
            aria-label={
              copyState === 'copied'
                ? 'Code copied'
                : copyState === 'failed'
                ? 'Clipboard unavailable'
                : 'Copy code snippet'
            }
          >
            {copyState === 'copied' ? <CheckIcon /> : <CopyIcon />}
            <span>
              {copyState === 'copied'
                ? 'Copied'
                : copyState === 'failed'
                ? 'Unavailable'
                : 'Copy'}
            </span>
          </button>
        )}
      </div>
      <pre className="sd-codeblock-pre">{children}</pre>
    </div>
  );
}
