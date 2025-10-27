// Map Paradox overall/role-blend to discrete tiers shown in UI.
// ASSUMED: use max(overallPercentile, role-blend) from existing scoring.
export type AssessmentTier = 100 | 90 | 80 | 70;

export function toAssessmentTier(p: number): AssessmentTier {
  const v = Math.round(p * 100);
  if (v >= 90) return 100;
  if (v >= 80) return 90;
  if (v >= 70) return 80;
  return 70;
}

export function tierText(t: AssessmentTier): string {
  return t >= 90 ? 'Strong Alignment' : 'Aligned';
}

export function formatTier(t: AssessmentTier): string {
  return `${t} - ${tierText(t)}`;
}
