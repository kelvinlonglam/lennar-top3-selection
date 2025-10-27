import React from 'react';

interface RankBadgeProps {
  rank: number;
}

export function RankBadge({ rank }: RankBadgeProps) {
  return (
    <span
      aria-label={`Rank ${rank}`}
      className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-900 text-white text-xs font-semibold"
    >
      {rank}
    </span>
  );
}
