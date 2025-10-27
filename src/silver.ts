import { Candidate, Requisition, ScoreRecord } from './types';
import { scoreCandidate } from './scoring';

export function recommendSilverForReq(
  req: Requisition,
  pool: Candidate[],
  limit = 5
): { candidates: Candidate[]; scores: ScoreRecord[] } {
  // Filter only silver medalists from the pool
  const silverMedalists = pool.filter(c => c.isSilverMedalist);

  // Filter to same state (distance data is only valid within same state)
  const samStateeSilverMedalists = silverMedalists.filter(
    c => c.location.state === req.state
  );

  // Score all same-state silver medalists for this requisition
  // Note: Distance data in silver pool is from their original requisition, not accurate for new req
  // Remove distance gate for silver medalists since they're exceptional candidates
  const relaxedReq: Requisition = {
    ...req,
    commutePolicy: {
      mode: req.commutePolicy.mode,
      max: 999 // Effectively unlimited for silver medalists in same state
    }
  };

  const scoredCandidates: { candidate: Candidate; score: ScoreRecord }[] = [];

  for (const candidate of samStateeSilverMedalists) {
    const score = scoreCandidate(candidate, relaxedReq);

    // Only include if they pass other gates (work auth, licenses, shifts)
    if (score.total > 0) {
      scoredCandidates.push({ candidate, score });
    }
  }

  // Sort by score
  scoredCandidates.sort((a, b) => b.score.total - a.score.total);

  // Take top N
  const topCandidates = scoredCandidates.slice(0, limit);

  return {
    candidates: topCandidates.map(sc => sc.candidate),
    scores: topCandidates.map(sc => sc.score)
  };
}

export function addSilverToReqPool(
  candidate: Candidate,
  reqId: string,
  existingCandidates: Candidate[]
): Candidate[] {
  // Check if candidate already exists in the pool
  const alreadyExists = existingCandidates.some(c => c.candId === candidate.candId);

  if (alreadyExists) {
    return existingCandidates;
  }

  // Add the silver medalist to the requisition's candidate pool
  // Update their ID to reflect they're now part of this req
  const updatedCandidate: Candidate = {
    ...candidate,
    // Keep original ID but add a marker
    candId: `${candidate.candId}_REQ_${reqId}`,
    // Add timestamp for when they were added
    applicationTimestamp: new Date().toISOString()
  };

  return [...existingCandidates, updatedCandidate];
}

export function getSilverMedalistInfo(candidate: Candidate): {
  tags: string[];
  sourceReq: string;
  description: string;
} | null {
  if (!candidate.isSilverMedalist) {
    return null;
  }

  return {
    tags: candidate.silverTags || [],
    sourceReq: candidate.silverSourceReqId || 'Unknown',
    description: `Silver medalist from ${candidate.silverSourceReqId || 'previous requisition'} - ${(candidate.silverTags || []).join(', ')}`
  };
}