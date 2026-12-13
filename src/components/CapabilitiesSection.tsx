import React from 'react';
import { CapabilityIcon } from './WireframeVisuals';

const CAPABILITIES: Array<{
  num: string;
  title: string;
  kind: 'web' | 'systems' | 'vision';
  description: string;
  stack: string;
}> = [
  {
    num: '01',
    title: 'Full-Stack Web',
    kind: 'web',
    description:
      'Production Next.js and TypeScript web applications engineered for crisp accessibility, static SSG performance, and clean UX.',
    stack: 'Next.js · TypeScript · React · Tailwind',
  },
  {
    num: '02',
    title: 'Systems & Tooling',
    kind: 'systems',
    description:
      'Local-first TeX workstations, CodeMirror & 2D schematic canvas editors, I2C DRC validation, and Android BLE GATT telemetry.',
    stack: 'TypeScript · Node.js · Kotlin · HTML5 Canvas',
  },
  {
    num: '03',
    title: 'Vision & Quant',
    kind: 'vision',
    description:
      'Browser-native TensorFlow.js & MediaPipe WebGL pipelines alongside deterministic client-side quant finance & Web Crypto analytics.',
    stack: 'TensorFlow.js · MediaPipe · WebGL · Web Crypto',
  },
];

export function CapabilitiesSection() {
  return (
    <section
      id="capabilities"
      className="sd-section"
      aria-labelledby="capabilities-title"
    >
      <div className="sd-sec-head">
        <div>
          <p className="sd-eyebrow">01 // Capabilities</p>
          <h2 id="capabilities-title" className="sd-h2">
            Core engineering stack
          </h2>
        </div>
        <p className="sd-sec-desc">
          Three areas where I build practical software from first principles—from
          responsive web platforms to real-time algorithmic tooling.
        </p>
      </div>

      <div className="sd-cap-grid">
        {CAPABILITIES.map((cap) => (
          <article key={cap.num} className="sd-cap-card">
            <div className="sd-cap-top">
              <span className="sd-cap-num">{cap.num}</span>
              <span className="sd-cap-tag">{cap.stack}</span>
            </div>

            <div className="sd-cap-visual">
              <CapabilityIcon kind={cap.kind} />
            </div>

            <h3>{cap.title}</h3>
            <p>{cap.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
