'use client';

import React from 'react';
import { useSite } from './SiteContext';
import {
  ArrowUpRightIcon,
  DownloadIcon,
  PrinterIcon,
} from './SiteIcons';

interface ResumeActionsProps {
  pdfHref: string | null;
}

export function ResumeActions({ pdfHref }: ResumeActionsProps) {
  const { openEnquire } = useSite();

  return (
    <div className="sd-resume-actions sd-print-hide">
      {pdfHref && (
        <a
          href={pdfHref}
          download
          className="sd-btn sd-btn-primary"
        >
          <DownloadIcon />
          Download PDF
        </a>
      )}
      <button
        type="button"
        className={pdfHref ? 'sd-btn sd-btn-ghost' : 'sd-btn sd-btn-primary'}
        onClick={() => window.print()}
      >
        <PrinterIcon />
        Print / Save PDF
      </button>
      <button
        type="button"
        className="sd-btn sd-btn-ghost"
        onClick={openEnquire}
      >
        Contact Sayan
        <ArrowUpRightIcon />
      </button>
    </div>
  );
}
