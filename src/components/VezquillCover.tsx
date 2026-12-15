import { Inter, Montserrat } from 'next/font/google';

const headline = Montserrat({
  subsets: ['latin'],
  weight: '600',
  preload: false,
});
const body = Inter({
  subsets: ['latin'],
  weight: ['400', '600'],
  preload: false,
});

// Parametric surface and brand artwork from Vezquill's website-v4 graphics.js.
const range = (n: number) => Array.from({ length: n + 1 }, (_, i) => i / n);
function proj(u: number, v: number) {
  const x = 190 + u * 710 + v * 130;
  const w = Math.sin(u * Math.PI * 2.2 - 1.2 + v * 1.55);
  const y =
    248 +
    v * 72 -
    w * (46 + 26 * Math.cos(v * Math.PI)) -
    54 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
  return `${x.toFixed(1)} ${y.toFixed(1)}`;
}
const ribs = range(34)
  .map(
    (v) =>
      'M' +
      range(80)
        .map((u) => proj(u, v))
        .join('L'),
  )
  .join('');
const secs = range(30)
  .map(
    (u) =>
      'M' +
      range(30)
        .map((v) => proj(u, v))
        .join('L'),
  )
  .join('');
const edges =
  'M' +
  range(80)
    .map((u) => proj(u, 0))
    .join('L') +
  'M' +
  range(80)
    .map((u) => proj(u, 1))
    .join('L') +
  'M' +
  range(30)
    .map((v) => proj(0, v))
    .join('L') +
  'M' +
  range(30)
    .map((v) => proj(1, v))
    .join('L');
const ticks = range(64)
  .map((_, i) => `M${110 + i * 15.6} 44v${i % 8 === 0 ? 11 : 4}`)
  .join('');

export function VezquillCover({ id }: { id: string }) {
  return (
    <svg className="project-art" viewBox="0 0 1220 686.25" aria-hidden="true">
      <defs>
        <radialGradient id={id + 'haze'}>
          <stop stopColor="#21190f" />
          <stop offset="1" stopColor="black" />
        </radialGradient>
      </defs>
      <rect width="1220" height="687" fill="black" />
      <ellipse
        cx="610"
        cy="490"
        rx="720"
        ry="330"
        fill={'url(#' + id + 'haze)'}
      />
      <g transform="translate(584 34) scale(.8125)">
        <defs>
          <linearGradient id={id + 'sqg'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#25272e" />
            <stop offset="100%" stopColor="#0e0f12" />
          </linearGradient>
        </defs>
        <rect
          x="2"
          y="2"
          width="60"
          height="60"
          rx="15"
          fill={'url(#' + id + 'sqg)'}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="1.2"
        />
        <path
          d="M13 21l11 29 10-16.5C47.5 34.5 53 19.5 54 11 38 12 26 19.5 27 34l-3 6-6-19z"
          fill="#efb96f"
        />
        <path
          d="M25.5 38.5q9-15 22-21.5"
          fill="none"
          stroke="#121418"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
      <g textAnchor="middle" fill="#f5f5f7" className={body.className}>
        <text x="610" y="107" fontSize="15" fontWeight="600">
          Vezquill
        </text>
        <g
          className={headline.className}
          fontSize="48"
          fontWeight="600"
          letterSpacing="-0.04em"
          textRendering="geometricPrecision"
        >
          <text x="610" y="159">
            Plain text in.
          </text>
          <text x="610" y="208.44">
            Print out.
          </text>
        </g>
        <g fill="#c5c5c7" fontSize="15.5">
          <text x="610" y="240">
            A local-first LaTeX workstation built for proofs, lemmas, and
          </text>
          <text x="610" y="263">
            long-form research. Your source, TeX engines, and compiled
          </text>
          <text x="610" y="286">
            PDFs stay on your own drive.
          </text>
        </g>
        <rect x="476" y="309" width="135" height="40" rx="20" />
        <text x="543" y="334" fill="black" fontSize="14">
          Install Vezquill
        </text>
        <text x="686" y="334" fill="#ebcda7" fontSize="14">
          Try live demo &#8250;
        </text>
      </g>
      <g transform="translate(122 350) scale(.8)" fill="none">
        <defs>
          <clipPath id={id + 'hf-lens'}>
            <circle className="vq-lens" cx="610" cy="212" r="84" />
          </clipPath>
          <radialGradient id={id + 'hf-glow'} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#efb96f" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#efb96f" stopOpacity="0" />
          </radialGradient>
          <g id={id + 'hf-mesh'}>
            <path d={ribs} strokeWidth="0.82" />
            <path d={secs} strokeWidth="0.6" opacity="0.45" />
            <path d={edges} strokeWidth="1.35" />
          </g>
        </defs>
        <g stroke="rgba(245,245,247,0.12)" strokeWidth="0.75">
          <path d="M60 44H1160M60 376H1160M110 28V394M1110 28V394" />
          <path d={ticks} />
          <line x1="60" y1="212" x2="1160" y2="212" strokeDasharray="3 7" />
          <line x1="610" y1="28" x2="610" y2="394" strokeDasharray="3 7" />
        </g>
        <g className="hf-breathe">
          <use href={'#' + id + 'hf-mesh'} stroke="rgba(239,185,111,0.34)" />
          <use
            href={'#' + id + 'hf-mesh'}
            stroke="rgba(245,245,247,0.18)"
            opacity="0.6"
          />
          <g clipPath={'url(#' + id + 'hf-lens)'}>
            <circle
              className="vq-lens"
              cx="610"
              cy="212"
              r="84"
              fill={'url(#' + id + 'hf-glow)'}
            />
            <use href={'#' + id + 'hf-mesh'} stroke="#efb96f" opacity="0.98" />
          </g>
        </g>
        <g className="vq-lens" transform="translate(610 212)" stroke="#efb96f">
          <circle r="84" strokeWidth="1.15" opacity="0.9" />
          <circle
            r="92"
            strokeWidth="0.6"
            strokeDasharray="2 7"
            opacity="0.5"
          />
          <path
            d="M-12 0H12M0-12V12M0-98v18M0 80v18M-98 0h18M80 0h18"
            strokeWidth="0.95"
          />
        </g>
        <g
          fill="rgba(245,245,247,0.46)"
          fontSize="10.5"
          letterSpacing="1.8"
          fontFamily="ui-monospace, Consolas, monospace"
        >
          <text x="110" y="34">
            FIG. 01 / PARAMETRIC FIELD
          </text>
          <text x="1110" y="34" textAnchor="end">
            z = sin(πu)·cos(πv)
          </text>
          <text x="110" y="396">
            LOCAL · 127.0.0.1:2303
          </text>
          <text x="1110" y="396" textAnchor="end">
            pdflatex · xelatex · lualatex
          </text>
        </g>
      </g>
    </svg>
  );
}
