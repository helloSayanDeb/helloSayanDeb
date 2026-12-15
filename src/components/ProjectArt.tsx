import { VezquillCover } from './VezquillCover';
import { useId } from 'react';
import type { Project } from '@/types';

const covers = {
  niars: ['#291318', '#ff987d', 'Research Portal'],
  nisl: ['#082434', '#89e8df', 'Official Web Portal'],
  gestureBulb: ['#100f2b', '#a997ff', 'Hand tracking · WebGL'],
  arthadvisor: ['#052320', '#51e5b6', 'Mutual fund analytics'],
  bipss: ['#071f36', '#66d8ff', 'Bluetooth telemetry'],
  iotEda: ['#101843', '#859bff', 'I²C validator'],
};

function Research() {
  return (
    <g transform="translate(734 254)">
      <g className="orbit">
        {[0, 60, 120].map((angle) => (
          <g key={angle} transform={'rotate(' + angle + ')'}>
            <ellipse rx="173" ry="62" strokeWidth="3" />
            <ellipse rx="163" ry="52" opacity=".34" />
            <circle cx="173" r="9" fill="#fff" />
          </g>
        ))}
      </g>
      <circle className="lamp-glow" r="22" fill="currentColor" />
      {[0, 12, 24].map((y) => (
        <path
          key={y}
          transform={'translate(0 ' + y + ')'}
          strokeWidth="3"
          d="M-202 153Q-102 123 0 192Q102 123 202 153"
        />
      ))}
    </g>
  );
}
function Institute() {
  return (
    <g transform="translate(740 278)" strokeWidth="3">
      <path d="M-212 165H212M-192 151H192M-175 137H175M-180 -41H180L0 -127Z M-191 -27H191M-128 -55H128L0 -112Z" />
      <circle cy="-78" r="12" fill="currentColor" />
      {[-145, -87, -29, 29, 87, 145].map((x) => (
        <g key={x} transform={'translate(' + x + ' 0)'}>
          <path d="M-18 -14H18L12 -3H-12ZM-11 5L-13 117H13L11 5ZM-18 126H18M0 5V117" />
          <path
            className="trace"
            style={{ animationDelay: x / 100 + 's' }}
            d="M0 117V5"
            pathLength="100"
            strokeWidth="6"
            stroke="white"
          />
        </g>
      ))}
      <path
        className="trace"
        d="M-180 -41L0 -127L180 -41"
        pathLength="100"
        stroke="white"
        strokeWidth="5"
      />
    </g>
  );
}
const illustrations = {
  niars: Research,
  nisl: Institute,
  gestureBulb: Lamp,
  arthadvisor: Chart,
  bipss: Monitor,
  iotEda: Circuit,
};

function Lamp() {
  return (
    <g transform="translate(735 246)">
      <path d="M0 -250V-135" strokeWidth="5" />
      <rect x="-44" y="-139" width="88" height="70" rx="16" fill="#27224c" />
      {[-120, -104, -88].map((y) => (
        <path key={y} d={'M-43 ' + y + 'h86'} />
      ))}
      <g className="lamp-glow">
        <path
          d="M-36 -69 C-38 -26 -107 -20 -107 56 A107 107 0 1 0 107 56 C107 -20 38 -26 36 -69Z"
          fill="#b3a2ff33"
          strokeWidth="4"
        />
        <path
          d="M-12 -69L-35 50 Q-20 8 0 50 Q20 8 35 50L12 -69"
          stroke="#fff"
          strokeWidth="5"
        />
        {Array.from({ length: 13 }, (_, i) => (
          <path
            key={i}
            transform={'translate(0 56) rotate(' + (i * 21 - 36) + ')'}
            d="M132 0h33"
            strokeWidth="4"
          />
        ))}
      </g>
    </g>
  );
}

function Chart() {
  return (
    <g>
      {Array.from({ length: 11 }, (_, i) => (
        <path
          key={i}
          transform={'translate(' + i * 39 + ' 0)'}
          opacity=".38"
          d="M535 120V455"
        />
      ))}
      {Array.from({ length: 17 }, (_, i) => (
        <path
          key={i}
          opacity={1 - i * 0.052}
          strokeWidth={i ? 1.6 : 5}
          transform={'translate(0 ' + i * 12 + ')'}
          d="M510 363Q550 337 584 346T657 278T765 246T868 144L936 83"
        />
      ))}
      <path
        className="trace"
        pathLength="100"
        stroke="white"
        strokeWidth="6"
        d="M510 363Q550 337 584 346T657 278T765 246T868 144L936 83"
      />
      <circle cx="936" cy="83" r="8" fill="white" />
    </g>
  );
}

function Monitor() {
  return (
    <g transform="translate(534 121)">
      <rect width="410" height="334" rx="48" fill="#0b334e" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} opacity=".22" d={'M34 ' + (65 + i * 30) + 'H376'} />
      ))}
      <path
        strokeWidth="5"
        d="M26 175h55q20-32 40 0h27l18 28 25-126 29 176 19-78h25q30-61 60 0h60"
      />
      <path
        className="trace"
        pathLength="100"
        stroke="white"
        strokeWidth="7"
        d="M26 175h55q20-32 40 0h27l18 28 25-126 29 176 19-78h25q30-61 60 0h60"
      />
      <circle cx="48" cy="36" r="6" fill="currentColor" />
      <path d="M67 36H130M318 298h55" />
    </g>
  );
}

function Circuit() {
  return (
    <g transform="translate(739 288) rotate(-25)" strokeWidth="3">
      {Array.from({ length: 4 }, (_, i) => (
        <g key={i} transform={'rotate(' + 90 * i + ')'}>
          {[-66, -22, 22, 66].map((x, j) => (
            <g key={x}>
              <path d={'M' + x + ' -95v-51l32 -32v-90'} opacity=".6" />
              <path
                className="trace"
                style={{ animationDelay: -j * 0.42 + 's' }}
                pathLength="100"
                d={'M' + x + ' -95v-51l32 -32v-90'}
                stroke="white"
              />
              <circle cx={x + 32} cy="-207" r="7" fill="#152963" />
              <rect
                x={x - 7}
                y="-119"
                width="14"
                height="30"
                fill="currentColor"
              />
            </g>
          ))}
        </g>
      ))}
      <rect x="-96" y="-96" width="192" height="192" rx="16" fill="#1b306e" />
      <rect x="-76" y="-76" width="152" height="152" rx="10" opacity=".56" />
      <text
        y="17"
        textAnchor="middle"
        fill="white"
        stroke="none"
        fontFamily="monospace"
        fontSize="54"
      >
        I²C
      </text>
    </g>
  );
}

export function ProjectArt({ project }: { project: Project }) {
  const id = useId().replaceAll(':', '');
  const key = project.visualKey;
  if (key === 'lemmata') return <VezquillCover id={id} />;
  const Art = illustrations[key];
  const [bg, ink, caption] = covers[key];
  return (
    <svg
      viewBox="0 0 1024 576"
      className="project-art"
      aria-hidden="true"
      style={{ color: ink }}
    >
      <defs>
        <pattern
          id={id + 'dots'}
          patternUnits="userSpaceOnUse"
          width="25"
          height="25"
        >
          <circle cx="2" cy="2" r="1.5" fill={ink} opacity=".23" />
        </pattern>
        <radialGradient id={id + 'light'}>
          <stop stopColor={ink} stopOpacity=".27" />
          <stop offset="1" stopColor={ink} stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1024" height="576" fill={bg} />
      <rect width="1024" height="576" fill={'url(#' + id + 'dots)'} />
      <circle cx="748" cy="285" r="383" fill={'url(#' + id + 'light)'} />
      <g
        stroke="currentColor"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <Art />
        <path d="M70 212h56l16-16h22" />
        <circle cx="169" cy="196" r="5" fill="currentColor" />
      </g>
      <text
        x="66"
        y="299"
        fontSize={key === 'iotEda' ? 59 : 78}
        fontWeight="600"
        letterSpacing="-3"
        fill="white"
      >
        {key === 'iotEda'
          ? 'IoT Schematic'
          : key === 'niars' || key === 'nisl'
            ? key.toUpperCase()
            : project.title}
      </text>
      <text x="70" y="353" fontSize="31" fill="currentColor">
        {key === 'iotEda' ? 'Canvas · ' : ''}
        {caption}
      </text>
    </svg>
  );
}
