import React from 'react';

interface BlueprintDividerProps {
  fig: string;
  label: string;
}

export function BlueprintDivider({ fig, label }: BlueprintDividerProps) {
  return (
    <div className="sd-bp-divider" aria-hidden="true">
      <span className="sd-bp-tag sd-bp-tag-left">{fig}</span>
      <span className="sd-bp-tag sd-bp-tag-right">{label}</span>
    </div>
  );
}
