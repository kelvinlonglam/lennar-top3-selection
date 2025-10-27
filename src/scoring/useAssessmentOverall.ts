import { Candidate, Requisition, ScoreRecord } from '../types';

/**
 * Get the overall assessment percent for tiering.
 * Returns max of overallPercentile and roleBlendAssess (both 0..1)
 */
export function useAssessmentOverall(
  candidate: Candidate,
  score: ScoreRecord
): number {
  const overall = candidate.assessment?.overallPercentile ?? 0;
  const blend = score.roleBlendAssess ?? 0;
  return Math.max(overall, blend);
}
