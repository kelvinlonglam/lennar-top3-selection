import React from 'react';
import { toAssessmentTier, formatTier } from '../scoring/assessmentTier';

interface AssessmentChipProps {
  percent: number;
}

export function AssessmentChip({ percent }: AssessmentChipProps) {
  const tier = toAssessmentTier(percent);
  const strong = tier >= 90;
  const cls = strong ? 'bg-emerald-100 text-emerald-900' : 'bg-blue-100 text-blue-900';

  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${cls}`}
      role="status"
      aria-label={`Assessment overall ${formatTier(tier)}`}
    >
      {formatTier(tier)}
    </span>
  );
}
