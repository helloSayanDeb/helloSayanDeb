import React from 'react';

export function ArrowUpRightIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M7 7h10v10M7 17 17 7" />
    </svg>
  );
}

export function ArrowRightIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M5 12h14M13 5l7 7-7 7" />
    </svg>
  );
}

export function ArrowDownIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 5v14M19 12l-7 7-7-7" />
    </svg>
  );
}

export function ArrowUpIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m5 12 7-7 7 7M12 19V5" />
    </svg>
  );
}

export function ArrowLeftIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="m12 19-7-7 7-7M19 12H5" />
    </svg>
  );
}

export function CloseIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

export function CopyIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

export function CheckIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `sd-i ${className}` : 'sd-i'}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

export function ChevronDownIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className ? `sd-i ${className}` : 'sd-i'}
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

export function LockIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="11" width="16" height="10" rx="2" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

export function SearchIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

export function PrinterIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 9V3h12v6" />
      <rect x="4" y="9" width="16" height="9" rx="2" />
      <path d="M8 14h8v7H8z" />
    </svg>
  );
}

export function DownloadIcon() {
  return (
    <svg className="sd-i" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 4v11m0 0-4-4m4 4 4-4M4 19h16" />
    </svg>
  );
}

export function BrandMark({ size = 32 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
      <rect
        x="1.5"
        y="1.5"
        width="29"
        height="29"
        rx="6"
        fill="#181816"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="1"
      />
      <path
        d="M12.5 10.5 7.5 16l5 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M19.5 10.5 24.5 16l-5 5.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m17.2 9.5-2.4 13"
        fill="none"
        stroke="#4353FF"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="24.5" cy="7.5" r="1.7" fill="#4353FF" />
    </svg>
  );
}
