'use client';

import React, { useEffect, useId, useRef } from 'react';
import type { ProjectVisualKey } from '@/types';

export function HeroWireframe() {
  const uid = useId().replace(/:/g, '');
  const svgRef = useRef<SVGSVGElement | null>(null);
  const clipCircleRef = useRef<SVGCircleElement | null>(null);
  const crosshairXRef = useRef<SVGLineElement | null>(null);
  const crosshairYRef = useRef<SVGLineElement | null>(null);
  const reticleRef = useRef<SVGGElement | null>(null);
  const coordTextRef = useRef<SVGTextElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const clipCircle = clipCircleRef.current;
    const cxLine = crosshairXRef.current;
    const cyLine = crosshairYRef.current;
    const reticle = reticleRef.current;
    const coordText = coordTextRef.current;
    if (!svg || !clipCircle || !cxLine || !cyLine || !reticle || !coordText) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const W = 520;
    const H = 420;
    let tx = 290;
    let ty = 195;
    let cx = tx;
    let cy = ty;
    let userControlled = false;
    let t0 = performance.now();
    let live = false;
    let raf = 0;

    const clamp = (val: number, min: number, max: number) =>
      Math.max(min, Math.min(max, val));
    const r1 = (n: number) => Math.round(n * 10) / 10;

    const place = () => {
      const px = r1(cx);
      const py = r1(cy);
      clipCircle.setAttribute('cx', String(px));
      clipCircle.setAttribute('cy', String(py));
      cxLine.setAttribute('x1', String(px));
      cxLine.setAttribute('x2', String(px));
      cyLine.setAttribute('y1', String(py));
      cyLine.setAttribute('y2', String(py));
      reticle.setAttribute('transform', `translate(${px} ${py})`);
      const labelX = Math.round(px).toString().padStart(3, '0');
      const labelY = Math.round(py).toString().padStart(3, '0');
      coordText.textContent = `X:${labelX} Y:${labelY}`;
    };

    const tick = (now: number) => {
      raf = 0;
      if (!userControlled && !rm) {
        const elapsed = (now - t0) / 1000;
        tx = 285 + Math.cos(elapsed * 0.45) * 58;
        ty = 195 + Math.sin(elapsed * 0.65) * 34;
      }
      const k = rm ? 1 : 0.14;
      cx += (tx - cx) * k;
      cy += (ty - cy) * k;
      place();

      const moving = Math.abs(tx - cx) > 0.25 || Math.abs(ty - cy) > 0.25;
      if (live && (moving || (!userControlled && !rm))) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (live && !raf) raf = requestAnimationFrame(tick);
    };

    const toSvg = (e: PointerEvent) => {
      const ctm = svg.getScreenCTM();
      if (!ctm) return { x: tx, y: ty };
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const mapped = pt.matrixTransform(ctm.inverse());
      return {
        x: clamp(mapped.x, 48, W - 48),
        y: clamp(mapped.y, 48, H - 48),
      };
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const p = toSvg(e);
      tx = p.x;
      ty = p.y;
      userControlled = true;
      wake();
    };

    const onDown = (e: PointerEvent) => {
      const p = toSvg(e);
      tx = p.x;
      ty = p.y;
      userControlled = true;
      wake();
    };

    const onLeave = () => {
      userControlled = false;
      t0 = performance.now();
      wake();
    };

    place();
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointerleave', onLeave);

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver((entries) => {
        live = entries[0]?.isIntersecting ?? false;
        wake();
      });
      observer.observe(svg);
    } else {
      live = true;
      wake();
    }

    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (observer) observer.disconnect();
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  const renderGraphGeometry = (accentMode: boolean) => {
    const strokeMain = accentMode ? '#F5F5F1' : 'rgba(245, 245, 241, 0.56)';
    const strokeSoft = accentMode ? 'rgba(138, 148, 255, 0.65)' : 'rgba(245, 245, 241, 0.22)';
    const strokeAxis = accentMode ? '#8A94FF' : 'rgba(245, 245, 241, 0.14)';
    const nodeFill = accentMode ? '#141736' : '#181816';
    const accent = accentMode ? '#7B88FF' : '#4353FF';

    return (
      <g>
        {/* Outer frame & geometric datum axes */}
        <rect
          x="24"
          y="24"
          width="472"
          height="372"
          rx="4"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1"
        />
        <path
          d="M24 72H496M24 348H496M136 24V396M384 24V396"
          fill="none"
          stroke={strokeAxis}
          strokeWidth="0.75"
          strokeDasharray="3 4"
        />

        {/* Orthogonal module pipeline & dependency edges */}
        <path
          d="M92 126H188C214 126 218 164 244 164H284"
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.25"
        />
        <path
          d="M92 212H172C200 212 204 186 244 186H284"
          fill="none"
          stroke={accentMode ? '#8A94FF' : strokeMain}
          strokeWidth="1.35"
        />
        <path
          d="M92 296H188C214 296 220 226 244 226H284"
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.25"
        />
        <path
          d="M366 196H412M325 244V286H408"
          fill="none"
          stroke={strokeMain}
          strokeWidth="1.25"
        />
        <path
          d="M260 88V148M260 244V322"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1"
        />

        {/* Geometric isometric lattice plane (pure abstract geometry) */}
        <polygon
          points="260,72 346,112 260,152 174,112"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1"
        />
        <polygon
          points="260,268 346,308 260,348 174,308"
          fill="none"
          stroke={strokeSoft}
          strokeWidth="1"
        />
        <path
          d="M217 92L303 132M303 92L217 132M217 288L303 328M303 288L217 328"
          fill="none"
          stroke={strokeAxis}
          strokeWidth="0.85"
        />

        {/* Left input nodes */}
        <g>
          <rect
            x="48"
            y="108"
            width="44"
            height="36"
            rx="3"
            fill={nodeFill}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <rect
            x="48"
            y="194"
            width="44"
            height="36"
            rx="3"
            fill={nodeFill}
            stroke={accent}
            strokeWidth="1.3"
          />
          <rect
            x="48"
            y="278"
            width="44"
            height="36"
            rx="3"
            fill={nodeFill}
            stroke={strokeMain}
            strokeWidth="1.2"
          />
          <line x1="58" y1="122" x2="82" y2="122" stroke={strokeSoft} strokeWidth="1.2" />
          <line x1="58" y1="130" x2="74" y2="130" stroke={strokeSoft} strokeWidth="1.2" />
          <line x1="58" y1="208" x2="82" y2="208" stroke={accent} strokeWidth="1.4" />
          <line x1="58" y1="216" x2="76" y2="216" stroke={strokeMain} strokeWidth="1.2" />
          <line x1="58" y1="292" x2="82" y2="292" stroke={strokeSoft} strokeWidth="1.2" />
          <line x1="58" y1="300" x2="72" y2="300" stroke={strokeSoft} strokeWidth="1.2" />
        </g>

        {/* Core compiler/scheduler diamond + module frame */}
        <rect
          x="284"
          y="148"
          width="82"
          height="96"
          rx="4"
          fill={nodeFill}
          stroke={accentMode ? '#F5F5F1' : strokeMain}
          strokeWidth="1.35"
        />
        <polygon
          points="325,168 349,196 325,224 301,196"
          fill="none"
          stroke={accent}
          strokeWidth="1.4"
        />
        <circle cx="325" cy="196" r="4.5" fill={accent} />

        {/* Output runtime blocks */}
        <rect
          x="412"
          y="174"
          width="60"
          height="44"
          rx="3"
          fill={nodeFill}
          stroke={strokeMain}
          strokeWidth="1.2"
        />
        <path d="M424 190H460M424 200H450" stroke={accent} strokeWidth="1.3" />

        <rect
          x="408"
          y="264"
          width="64"
          height="44"
          rx="3"
          fill={nodeFill}
          stroke={strokeMain}
          strokeWidth="1.2"
        />
        <circle cx="426" cy="286" r="6" fill="none" stroke={strokeSoft} strokeWidth="1.2" />
        <line x1="438" y1="283" x2="460" y2="283" stroke={strokeSoft} strokeWidth="1.2" />
        <line x1="438" y1="291" x2="454" y2="291" stroke={strokeSoft} strokeWidth="1.2" />

        {/* Vertex intersection dots */}
        <circle cx="92" cy="126" r="2.5" fill={strokeMain} />
        <circle cx="92" cy="212" r="3" fill={accent} />
        <circle cx="92" cy="296" r="2.5" fill={strokeMain} />
        <circle cx="284" cy="164" r="2.5" fill={strokeMain} />
        <circle cx="284" cy="186" r="3" fill={accent} />
        <circle cx="284" cy="226" r="2.5" fill={strokeMain} />
        <circle cx="366" cy="196" r="2.5" fill={accent} />

        {/* Coordinate labels */}
        <text
          x="36"
          y="48"
          fill={strokeSoft}
          fontSize="9.5"
          fontFamily="var(--sd-font-mono)"
          letterSpacing="1.6"
        >
          DAG // MODULE TOPOLOGY
        </text>
        <text
          x="484"
          y="48"
          fill={strokeSoft}
          fontSize="9.5"
          fontFamily="var(--sd-font-mono)"
          letterSpacing="1.4"
          textAnchor="end"
        >
          SYS.01
        </text>
        <text
          x="36"
          y="380"
          fill={strokeSoft}
          fontSize="9.5"
          fontFamily="var(--sd-font-mono)"
          letterSpacing="1.4"
        >
          AST -&gt; CODEGEN -&gt; RUNTIME
        </text>
        <text
          x="484"
          y="380"
          fill={accentMode ? '#8A94FF' : strokeSoft}
          fontSize="9.5"
          fontFamily="var(--sd-font-mono)"
          letterSpacing="1.4"
          textAnchor="end"
        >
          0x00..0x3F
        </text>
      </g>
    );
  };

  const clipId = `sd-hero-lens-${uid}`;
  const gridId = `sd-hero-grid-${uid}`;
  const dotId = `sd-hero-dot-${uid}`;

  return (
    <div className="sd-hero-visual">
      <svg
        ref={svgRef}
        viewBox="0 0 520 420"
        role="img"
        aria-label="Geometric software topology diagram with an interactive crosshair inspector lens"
      >
        <defs>
          <clipPath id={clipId}>
            <circle ref={clipCircleRef} cx="290" cy="195" r="74" />
          </clipPath>
          <pattern id={dotId} width="18" height="18" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.9" fill="#F5F5F1" fillOpacity="0.14" />
          </pattern>
          <pattern id={gridId} width="16" height="16" patternUnits="userSpaceOnUse">
            <path
              d="M16 0H0V16"
              fill="none"
              stroke="#4353FF"
              strokeOpacity="0.28"
              strokeWidth="0.7"
            />
          </pattern>
        </defs>

        <rect width="520" height="420" rx="6" fill="#181816" />
        <rect width="520" height="420" rx="6" fill={`url(#${dotId})`} />

        {/* Base wireframe */}
        {renderGraphGeometry(false)}

        {/* Inspector lens clipped layer */}
        <g clipPath={`url(#${clipId})`}>
          <rect width="520" height="420" fill="#111530" />
          <rect width="520" height="420" fill={`url(#${gridId})`} />
          {renderGraphGeometry(true)}
        </g>

        {/* Crosshair guide axes */}
        <g style={{ pointerEvents: 'none' }}>
          <line
            ref={crosshairXRef}
            x1="290"
            x2="290"
            y1="24"
            y2="396"
            stroke="#4353FF"
            strokeOpacity="0.32"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          <line
            ref={crosshairYRef}
            x1="24"
            x2="496"
            y1="195"
            y2="195"
            stroke="#4353FF"
            strokeOpacity="0.32"
            strokeWidth="0.9"
            strokeDasharray="3 3"
          />
          <g ref={reticleRef} transform="translate(290 195)">
            <circle
              r="74"
              fill="none"
              stroke="#4353FF"
              strokeWidth="1.35"
              strokeOpacity="0.9"
            />
            <circle r="3" fill="#4353FF" />
            <path
              d="M-84 0h12M72 0h12M0-84v12M0 72v12"
              stroke="#4353FF"
              strokeWidth="1.2"
            />
            <g transform="translate(0 92)">
              <rect
                x="-52"
                y="-9"
                width="104"
                height="18"
                rx="3"
                fill="#4353FF"
              />
              <text
                ref={coordTextRef}
                y="3.5"
                fill="#F5F5F1"
                fontSize="9.5"
                fontFamily="var(--sd-font-mono)"
                textAnchor="middle"
                letterSpacing="0.8"
              >
                X:290 Y:195
              </text>
            </g>
          </g>
        </g>
      </svg>
    </div>
  );
}

export function CapabilityIcon({ kind }: { kind: 'web' | 'systems' | 'vision' }) {
  if (kind === 'web') {
    return (
      <svg className="sd-cap-icon" viewBox="0 0 64 64" aria-hidden="true">
        <rect
          x="8"
          y="10"
          width="48"
          height="44"
          rx="3"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <path
          d="M8 20h48M24 20v34"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.45"
          strokeWidth="1.1"
        />
        <circle cx="14" cy="15" r="1.4" fill="currentColor" fillOpacity="0.7" />
        <circle cx="19.5" cy="15" r="1.4" fill="currentColor" fillOpacity="0.7" />
        <rect
          x="30"
          y="26"
          width="20"
          height="10"
          rx="1.5"
          fill="none"
          stroke="#4353FF"
          strokeWidth="1.3"
        />
        <path
          d="M30 42h14M30 47h10M13 27h6M13 33h6M13 39h6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="50" cy="31" r="2.2" fill="#4353FF" />
      </svg>
    );
  }

  if (kind === 'systems') {
    return (
      <svg className="sd-cap-icon" viewBox="0 0 64 64" aria-hidden="true">
        <rect
          x="10"
          y="12"
          width="16"
          height="14"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="38"
          y="12"
          width="16"
          height="14"
          rx="2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
        />
        <rect
          x="22"
          y="38"
          width="20"
          height="14"
          rx="2"
          fill="none"
          stroke="#4353FF"
          strokeWidth="1.4"
        />
        <path
          d="M18 26v6h14v6M46 26v6H32"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.7"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27 45h10"
          fill="none"
          stroke="#4353FF"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="32" r="2.3" fill="#4353FF" />
      </svg>
    );
  }

  return (
    <svg className="sd-cap-icon" viewBox="0 0 64 64" aria-hidden="true">
      <path
        d="M10 50h44M12 12v40"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.55"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M14 44c9-2 13-14 19-20s12-7 19-10"
        fill="none"
        stroke="#4353FF"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14 46c11 0 18-8 24-13s9-6 14-7"
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.15"
        strokeDasharray="3 2.5"
      />
      <circle cx="24" cy="34" r="2.2" fill="currentColor" />
      <circle cx="33" cy="24" r="2.6" fill="#4353FF" />
      <circle cx="45" cy="17" r="2.2" fill="#4353FF" />
    </svg>
  );
}

const VISUAL_LABELS: Record<ProjectVisualKey, string> = {
  lemmata: 'Vezquill local-first LaTeX and vector PDF workstation diagram',
  nisl: 'NISL institutional portal architectural linework diagram',
  niars: 'NIARS Research Portal static SSG and division graph diagram',
  arthadvisor: 'ArthaDvisor quantitative workbench and AES-GCM vault diagram',
  gestureBulb: 'GestureLite TensorFlow.js and MediaPipe WebGL lamp diagram',
  bipss: 'BIPSS Android BLE GATT telemetry stream diagram',
  iotEda: 'IoT Schematic Canvas I2C validator and DRC diagram',
};

export function ProjectWireframe({
  visualKey,
  mode = 'wireframe',
  transparentBg = false,
  decorative = false,
}: {
  visualKey: ProjectVisualKey;
  mode?: 'wireframe' | 'telemetry';
  transparentBg?: boolean;
  decorative?: boolean;
}) {
  const uid = useId().replace(/:/g, '');
  const isTel = mode === 'telemetry';
  const ink = isTel ? '#F5F5F1' : 'rgba(245, 245, 241, 0.84)';
  const muted = isTel ? 'rgba(138, 148, 255, 0.52)' : 'rgba(245, 245, 241, 0.25)';
  const faint = isTel ? 'rgba(67, 83, 255, 0.22)' : 'rgba(245, 245, 241, 0.1)';
  const accent = isTel ? '#7B88FF' : '#4353FF';
  const fillBg = isTel ? '#10142A' : '#161614';
  const panelFill = isTel ? '#151B3A' : '#1B1B18';

  const gridPatternId = `sd-pw-grid-${uid}`;

  return (
    <svg
      viewBox="0 0 440 260"
      className="sd-pw-svg"
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative ? true : undefined}
      aria-label={decorative ? undefined : VISUAL_LABELS[visualKey]}
    >
      {!transparentBg && (
        <>
          <defs>
            <pattern id={gridPatternId} width="16" height="16" patternUnits="userSpaceOnUse">
              {isTel ? (
                <path
                  d="M16 0H0V16"
                  fill="none"
                  stroke="#4353FF"
                  strokeOpacity="0.2"
                  strokeWidth="0.6"
                />
              ) : (
                <circle cx="1" cy="1" r="0.85" fill="#F5F5F1" fillOpacity="0.12" />
              )}
            </pattern>
          </defs>

          <rect width="440" height="260" fill={fillBg} />
          <rect width="440" height="260" fill={`url(#${gridPatternId})`} />
        </>
      )}

      {visualKey === 'lemmata' && (
        <g>
          {/* Dual-pane LaTeX AST & PDF render wireframe */}
          <rect x="28" y="26" width="384" height="208" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <line x1="28" y1="52" x2="412" y2="52" stroke={muted} strokeWidth="1" />
          <line x1="216" y1="52" x2="216" y2="234" stroke={muted} strokeWidth="1" />
          <circle cx="44" cy="39" r="3" fill={muted} />
          <circle cx="56" cy="39" r="3" fill={muted} />
          <circle cx="68" cy="39" r="3" fill={accent} />
          <text x="398" y="42" fill={accent} fontSize="9" fontFamily="var(--sd-font-mono)" textAnchor="end">
            {isTel ? 'TEX LIVE · <1S' : 'VEZQUILL // TEX'}
          </text>

          {/* Left editor code tokens */}
          <path
            d="M44 74h76M44 92h124M56 110h96M56 128h118M44 146h82M44 168h110M56 186h88M44 206h64"
            stroke={ink}
            strokeOpacity="0.55"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect x="44" y="102" width="138" height="36" rx="2" fill="none" stroke={accent} strokeWidth="1" strokeDasharray="3 2" />

          {/* Right math formula blocks */}
          <rect x="236" y="70" width="156" height="58" rx="3" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M258 84c-8 10-8 22 0 32M272 99h44M284 90l10 18M294 90l-10 18M330 92h44M330 105h32" stroke={accent} strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <rect x="236" y="144" width="72" height="68" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="320" y="144" width="72" height="68" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <path d="M250 162h44M250 176h36M250 190h40M334 162h44M334 176h32M334 190h38" stroke={faint} strokeWidth="2" strokeLinecap="round" />

          {/* Sync bridge arrow */}
          <path d="M182 120H236" stroke={accent} strokeWidth="1.5" strokeDasharray={isTel ? undefined : '4 3'} />
          <circle cx="216" cy="120" r="4" fill={accent} />
        </g>
      )}

      {visualKey === 'nisl' && (
        <g>
          {/* Institutional portal ISR grid & edge cache nodes */}
          <rect x="32" y="28" width="376" height="204" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <path d="M32 58h376" stroke={muted} strokeWidth="1" />
          <rect x="48" y="38" width="48" height="10" rx="2" fill={accent} fillOpacity="0.85" />
          <path d="M286 43h26M324 43h26M362 43h28" stroke={ink} strokeOpacity="0.6" strokeWidth="1.5" strokeLinecap="round" />

          {/* Hero banner + 3 modular department blocks */}
          <rect x="48" y="72" width="224" height="64" rx="3" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M62 92h132M62 106h168M62 118h96" stroke={ink} strokeOpacity="0.6" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="286" y="72" width="106" height="64" rx="3" fill="none" stroke={accent} strokeWidth="1.2" />
          <circle cx="339" cy="96" r="12" fill="none" stroke={accent} strokeWidth="1.2" />
          <text x="339" y="124" fill={accent} fontSize="8.5" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            {isTel ? 'ISR 98/100' : 'EDGE CACHE'}
          </text>

          <rect x="48" y="150" width="108" height="66" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="166" y="150" width="108" height="66" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="284" y="150" width="108" height="66" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <path d="M62 170h68M62 184h80M180 170h68M180 184h80M298 170h68M298 184h80" stroke={faint} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {visualKey === 'niars' && (
        <g>
          {/* Academic publishing index & citation schema graph */}
          <rect x="34" y="28" width="248" height="204" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <path d="M52 54h136M52 68h190" stroke={ink} strokeWidth="1.8" strokeLinecap="round" />
          <rect x="52" y="86" width="212" height="36" rx="3" fill="none" stroke={accent} strokeWidth="1.2" />
          <rect x="52" y="132" width="212" height="36" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="52" y="178" width="212" height="36" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <path d="M66 100h98M66 110h150M66 146h112M66 156h140M66 192h90M66 202h156" stroke={ink} strokeOpacity="0.55" strokeWidth="1.5" strokeLinecap="round" />

          {/* Right citation graph */}
          <rect x="298" y="28" width="108" height="204" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <path d="M352 72l-28 46h56z" fill="none" stroke={ink} strokeWidth="1.2" />
          <path d="M352 118v54M324 118l28 54M380 118l-28 54" stroke={accent} strokeWidth="1.2" />
          <circle cx="352" cy="72" r="5" fill={accent} />
          <circle cx="324" cy="118" r="4" fill={panelFill} stroke={ink} strokeWidth="1.2" />
          <circle cx="380" cy="118" r="4" fill={panelFill} stroke={ink} strokeWidth="1.2" />
          <circle cx="352" cy="172" r="5" fill={accent} />
          <text x="352" y="210" fill={accent} fontSize="8.5" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            {isTel ? 'TTFB <45ms' : 'OG SCHEMA'}
          </text>
        </g>
      )}

      {visualKey === 'arthadvisor' && (
        <g>
          {/* Quantitative Monte Carlo fan chart & Sharpe covariance grid */}
          <rect x="28" y="26" width="384" height="208" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <path d="M58 46v154h230" fill="none" stroke={ink} strokeOpacity="0.65" strokeWidth="1.2" />
          <path d="M58 162H288M58 124H288M58 86H288" stroke={faint} strokeWidth="1" strokeDasharray="3 3" />

          {/* Monte Carlo cone */}
          {isTel && (
            <polygon
              points="58,166 138,136 218,96 284,60 284,186 218,176 138,168"
              fill="#4353FF"
              fillOpacity="0.16"
            />
          )}
          <path d="M58 166C116 154 196 106 284 62" fill="none" stroke={accent} strokeWidth="1.6" />
          <path d="M58 166C124 156 196 132 284 114" fill="none" stroke={ink} strokeWidth="1.5" />
          <path d="M58 166C128 164 202 162 284 148" fill="none" stroke={muted} strokeWidth="1.2" strokeDasharray="4 3" />
          <path d="M58 166C128 168 202 178 284 186" fill="none" stroke={muted} strokeWidth="1.1" />

          {/* Allocation bars */}
          <rect x="304" y="48" width="90" height="152" rx="3" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="316" y="72" width="66" height="10" rx="2" fill={accent} fillOpacity="0.85" />
          <rect x="316" y="96" width="48" height="10" rx="2" fill={ink} fillOpacity="0.55" />
          <rect x="316" y="120" width="56" height="10" rx="2" fill={ink} fillOpacity="0.35" />
          <rect x="316" y="144" width="36" height="10" rx="2" fill={accent} fillOpacity="0.5" />
          <text x="349" y="182" fill={accent} fontSize="8.5" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            {isTel ? '72 TOOLS' : 'AES-GCM · AMFI'}
          </text>
        </g>
      )}

      {visualKey === 'gestureBulb' && (
        <g>
          {/* MediaPipe 21-point hand landmark skeleton & PWM dimming ring */}
          <rect x="28" y="26" width="384" height="208" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          {/* Hand skeleton */}
          <g stroke={ink} strokeWidth="1.3" fill="none">
            {/* Palm base to 5 finger chains */}
            <path d="M132 192l-26-34-18-28" />
            <path d="M132 192l-10-52-4-48" stroke={accent} strokeWidth="1.5" />
            <path d="M132 192l8-58 4-54" />
            <path d="M132 192l24-50 10-44" />
            <path d="M132 192l38-36 16-30" />
            <path d="M106 158l16-18 18-6 16 8 14 14" stroke={muted} strokeWidth="1" />
          </g>
          {/* Pinch vector */}
          <line x1="88" y1="130" x2="118" y2="92" stroke={accent} strokeWidth="1.4" strokeDasharray="3 3" />
          {/* Landmark nodes */}
          {[
            [132, 192],
            [106, 158],
            [88, 130],
            [122, 140],
            [118, 92],
            [140, 134],
            [144, 80],
            [156, 142],
            [166, 98],
            [170, 156],
            [186, 126],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx === 2 || idx === 4 ? 4 : 2.8}
              fill={idx === 2 || idx === 4 ? accent : panelFill}
              stroke={idx === 2 || idx === 4 ? '#F5F5F1' : ink}
              strokeWidth="1.2"
            />
          ))}

          {/* Telemetry pulse & illumination output dial */}
          <path d="M196 130h86" stroke={accent} strokeWidth="1.4" strokeDasharray="4 3" />
          <circle cx="336" cy="130" r="46" fill="none" stroke={muted} strokeWidth="1" />
          <circle cx="336" cy="130" r="32" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="148 54" />
          <circle cx="336" cy="130" r="14" fill={isTel ? '#4353FF' : 'none'} fillOpacity="0.28" stroke={ink} strokeWidth="1.2" />
          <text x="336" y="198" fill={accent} fontSize="8.5" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            {isTel ? 'TF.JS · WEBGL' : '21 LANDMARKS'}
          </text>
        </g>
      )}

      {visualKey === 'bipss' && (
        <g>
          {/* Android BLE GATT packet & physiological time-series telemetry */}
          <rect x="30" y="28" width="112" height="204" rx="8" fill={panelFill} stroke={ink} strokeWidth="1.2" />
          <line x1="68" y1="40" x2="104" y2="40" stroke={muted} strokeWidth="2" strokeLinecap="round" />
          <rect x="42" y="54" width="88" height="44" rx="3" fill="none" stroke={accent} strokeWidth="1.2" />
          <path d="M50 76h12l6-12 8 24 8-16 6 4h22" fill="none" stroke={accent} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="42" y="110" width="88" height="24" rx="2" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="42" y="142" width="88" height="24" rx="2" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="42" y="174" width="88" height="24" rx="2" fill="none" stroke={muted} strokeWidth="1" />

          {/* Right GATT packet & telemetry stream */}
          <rect x="166" y="28" width="244" height="204" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <path d="M142 76h24" stroke={accent} strokeWidth="1.5" />
          <path d="M188 122h22l12-34 14 66 14-48 12 16h34l10-20 12 30 10-10h62" fill="none" stroke={ink} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="188" y="168" width="60" height="36" rx="2" fill="none" stroke={accent} strokeWidth="1.1" />
          <rect x="258" y="168" width="60" height="36" rx="2" fill="none" stroke={muted} strokeWidth="1" />
          <rect x="328" y="168" width="60" height="36" rx="2" fill="none" stroke={muted} strokeWidth="1" />
          <text x="288" y="52" fill={accent} fontSize="9" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            {isTel ? 'BLE GATT SYNC: 20ms' : 'GATT TELEMETRY STREAM'}
          </text>
        </g>
      )}

      {visualKey === 'iotEda' && (
        <g>
          {/* 2D snapped canvas schematic router + C++ header export */}
          <rect x="28" y="26" width="236" height="208" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          {/* MCU block */}
          <rect x="64" y="80" width="68" height="92" rx="3" fill="none" stroke={ink} strokeWidth="1.3" />
          <text x="98" y="130" fill={ink} fontSize="9.5" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            MCU
          </text>
          {/* Pin stubs & routed traces */}
          <path
            d="M132 96h42v-28h46M132 114h58v16h30M132 132h42v36h46M132 150h26v48h62"
            fill="none"
            stroke={accent}
            strokeWidth="1.3"
          />
          <rect x="220" y="54" width="28" height="28" rx="2" fill="none" stroke={ink} strokeWidth="1.1" />
          <rect x="220" y="116" width="28" height="28" rx="2" fill="none" stroke={ink} strokeWidth="1.1" />
          <rect x="220" y="176" width="28" height="28" rx="2" fill="none" stroke={ink} strokeWidth="1.1" />
          <circle cx="174" cy="96" r="2.5" fill={accent} />
          <circle cx="190" cy="114" r="2.5" fill={accent} />

          {/* Generated C++ Header panel */}
          <rect x="278" y="26" width="134" height="208" rx="4" fill={panelFill} stroke={muted} strokeWidth="1" />
          <text x="292" y="48" fill={accent} fontSize="8.5" fontFamily="var(--sd-font-mono)">
            {isTel ? 'DRC: 0 ISSUES' : 'I2C BUS'}
          </text>
          <path
            d="M292 70h88M292 88h100M292 106h74M292 124h92M292 142h82M292 160h96M292 178h68"
            stroke={ink}
            strokeOpacity="0.6"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <rect x="290" y="194" width="108" height="22" rx="2" fill="none" stroke={accent} strokeWidth="1" />
          <text x="344" y="208" fill={accent} fontSize="8" fontFamily="var(--sd-font-mono)" textAnchor="middle">
            SIMULATE DRC
          </text>
        </g>
      )}
    </svg>
  );
}
