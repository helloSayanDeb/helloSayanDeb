'use client';
import { Printer, Download } from 'lucide-react';
export function ResumeActions({ pdfHref }: { pdfHref: string | null }) {
  return (
    <div className="actions sd-print-hide">
      <button className="press primary" onClick={() => window.print()}>
        <Printer size={16} />
        Print / Save PDF
      </button>
      {pdfHref && (
        <a className="press" download href={pdfHref}>
          <Download size={16} />
          Download PDF
        </a>
      )}
    </div>
  );
}
