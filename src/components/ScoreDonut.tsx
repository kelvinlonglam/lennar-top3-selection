import React from 'react';

interface ScoreDonutProps {
  value: number;
  size?: number;
  stroke?: number;
  label?: string;
  padding?: number;      // Inner gap between text and ring in px (default 3)
  fontScale?: number;    // Multiplier for font size (default 0.42 of size)
}

export function ScoreDonut({
  value,
  size = 40,
  stroke = 6,
  label = 'Match score',
  padding = 3,
  fontScale = 0.42
}: ScoreDonutProps) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  // Inner radius: shrink the ring a bit to create breathing room for text
  const r = Math.max(2, (size - stroke) / 2 - padding);
  const c = 2 * Math.PI * r;
  const off = c - (pct / 100) * c;

  // Font size that scales with size but leaves room from the ring
  const fontPx = Math.max(10, Math.round(size * fontScale - padding));

  return (
    <svg
      width={size}
      height={size}
      role="img"
      aria-label={`${label} ${pct}%`}
      className="text-slate-200"
      viewBox={`0 0 ${size} ${size}`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="currentColor"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        stroke="currentColor"
        strokeWidth={stroke}
        className="text-blue-600 transition-[stroke-dashoffset] duration-500 ease-out"
        strokeDasharray={c}
        strokeDashoffset={off}
        strokeLinecap="round"
        fill="none"
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        className="font-semibold tabular-nums select-none"
        style={{ fontSize: `${fontPx}px`, paintOrder: 'stroke', stroke: 'white', strokeWidth: 0 }}
      >
        {pct}
      </text>
    </svg>
  );
}
