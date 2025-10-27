import { Candidate, Requisition, ScoreRecord, ScoreFeatures, RoleFamily } from './types';
import { PRNG } from './utils/prng';
import { toAssessmentTier, formatTier } from './scoring/assessmentTier';

const MODEL_VERSION = 'v1.0.0';

interface WeightConfig {
  SKILLS: number;
  ASSESS: number;
  EXP: number;
  RECENCY: number;
  DIST: number;
  AVAIL: number;
  BONUS: number;
}

const WEIGHTS: Record<RoleFamily, WeightConfig> = {
  Build: {
    SKILLS: 40,
    ASSESS: 20,
    EXP: 20,
    RECENCY: 5,
    DIST: 10,
    AVAIL: 3,
    BONUS: 2
  },
  Sell: {
    SKILLS: 35,
    ASSESS: 30,
    EXP: 15,
    RECENCY: 5,
    DIST: 3,
    AVAIL: 5,
    BONUS: 7
  },
  Care: {
    SKILLS: 35,
    ASSESS: 25,
    EXP: 20,
    RECENCY: 5,
    DIST: 5,
    AVAIL: 5,
    BONUS: 5
  }
};

function checkGates(candidate: Candidate, req: Requisition): { passed: boolean; reason?: string } {
  // Work authorization check
  const invalidWorkAuth = ['H1B Visa', 'No Authorization'];
  if (invalidWorkAuth.some(auth => candidate.workAuth.includes(auth))) {
    return { passed: false, reason: 'Work authorization not aligned' };
  }

  // Commute check - DISABLED
  // Distance gate removed to allow all candidates regardless of commute
  // const { mode, max } = req.commutePolicy;
  // const distance = mode === 'miles'
  //   ? candidate.location.milesToWorksite || 999
  //   : candidate.location.minutesToWorksite || 999;
  //
  // if (distance > max && !candidate.location.relocation) {
  //   return { passed: false, reason: 'Commute distance exceeds requirement' };
  // }

  // Required licenses check - DISABLED
  // License gate removed to allow all candidates regardless of licenses
  // const hasAllLicenses = req.licensesRequired.every(
  //   reqLicense => candidate.licenses.some(
  //     candLicense => candLicense.toLowerCase().includes(reqLicense.toLowerCase())
  //   )
  // );
  //
  // if (!hasAllLicenses) {
  //   return { passed: false, reason: 'Missing required license(s)' };
  // }

  // Required shifts check - DISABLED
  // Shift gate removed to allow all candidates regardless of availability
  // const hasRequiredShifts = req.shiftRequirements.every(
  //   shift => candidate.availability.includes(shift)
  // );
  //
  // if (!hasRequiredShifts) {
  //   return { passed: false, reason: 'Availability does not match shift requirements' };
  // }

  // Assessment presence check (assumed all have it in this simulation)

  return { passed: true };
}

function calculateSkillsScore(candidate: Candidate, req: Requisition): { score: number; coverage: number; evidence: number } {
  const mustHaveMatches = req.mustHaves.filter(skill =>
    candidate.parsedSkills.some(candSkill =>
      candSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(candSkill.toLowerCase())
    )
  );

  const niceHaveMatches = req.niceToHaves.filter(skill =>
    candidate.parsedSkills.some(candSkill =>
      candSkill.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(candSkill.toLowerCase())
    )
  );

  const M = mustHaveMatches.length / Math.max(1, req.mustHaves.length);
  const N = niceHaveMatches.length / Math.max(1, req.niceToHaves.length);

  // Check for evidence in resume
  const hasEvidence = mustHaveMatches.filter(skill =>
    candidate.resumeText.toLowerCase().includes(skill.toLowerCase())
  );
  const evidenceRatio = hasEvidence.length / Math.max(1, req.mustHaves.length);
  const evidenceBonus = evidenceRatio >= 0.8 ? 0.05 : 0;

  const score = Math.min(1, 0.6 * M + 0.4 * N + evidenceBonus);

  return { score, coverage: M, evidence: evidenceRatio };
}

function calculateAssessmentScore(candidate: Candidate, req: Requisition): { score: number; roleBlend: number } {
  const { overallPercentile, subscales } = candidate.assessment;

  let roleBlend = 0;
  if (req.roleFamily === 'Build') {
    roleBlend = (subscales.safety || 0) * 0.4 +
                (subscales.problemSolving || 0) * 0.4 +
                (subscales.conscientiousness || 0) * 0.2;
  } else if (req.roleFamily === 'Sell') {
    roleBlend = (subscales.salesDrive || 0) * 0.5 +
                (subscales.serviceOrientation || 0) * 0.3 +
                (subscales.problemSolving || 0) * 0.2;
  } else { // Care
    roleBlend = (subscales.serviceOrientation || 0) * 0.5 +
                (subscales.conscientiousness || 0) * 0.3 +
                (subscales.problemSolving || 0) * 0.2;
  }

  const score = Math.max(overallPercentile, roleBlend);
  return { score, roleBlend };
}

function calculateDistanceScore(candidate: Candidate, req: Requisition): number {
  const { mode, max } = req.commutePolicy;

  if (mode === 'miles') {
    const miles = candidate.location.milesToWorksite || 999;
    if (miles <= 15) return 1;
    if (miles >= 60) return candidate.location.relocation ? 0.3 : 0;
    return 1 - ((miles - 15) / 45);
  } else { // minutes
    const minutes = candidate.location.minutesToWorksite || 999;
    if (minutes <= 30) return 1;
    if (minutes >= 75) return candidate.location.relocation ? 0.3 : 0;
    return 1 - ((minutes - 30) / 45);
  }
}

function calculateBonusScore(candidate: Candidate, req: Requisition): number {
  let bonus = 0;

  // Silver medalist bonus
  if (candidate.isSilverMedalist) {
    bonus += 0.03;
  }

  // Extra relevant skills
  const extraSkills = candidate.parsedSkills.filter(skill =>
    !req.mustHaves.includes(skill) && !req.niceToHaves.includes(skill)
  );
  if (extraSkills.length > 2) {
    bonus += 0.02;
  }

  // Recent application
  const daysAgo = candidate.applicationTimestamp
    ? (Date.now() - new Date(candidate.applicationTimestamp).getTime()) / (1000 * 60 * 60 * 24)
    : 30;
  if (daysAgo < 7) {
    bonus += 0.01;
  }

  // Immediate availability
  if (candidate.earliestStart) {
    const startDays = (new Date(candidate.earliestStart).getTime() - Date.now()) / (1000 * 60 * 60 * 24);
    if (startDays <= 14) {
      bonus += 0.01;
    }
  }

  return Math.min(0.1, bonus);
}

export function scoreCandidate(candidate: Candidate, req: Requisition): ScoreRecord {
  const gateCheck = checkGates(candidate, req);
  if (!gateCheck.passed) {
    return {
      candId: candidate.candId,
      reqId: req.reqId,
      total: 0,
      features: {
        SKILLS: 0,
        ASSESS: 0,
        EXP: 0,
        RECENCY: 0,
        DIST: 0,
        AVAIL: 0,
        BONUS: 0
      },
      confidence: 'Low',
      contributions: [`Excluded: ${gateCheck.reason}`],
      modelVersion: MODEL_VERSION,
      calculatedAt: new Date().toISOString(),
      mustHaveCoverage: 0,
      roleBlendAssess: 0
    };
  }

  // Calculate features
  const skillsResult = calculateSkillsScore(candidate, req);
  const assessResult = calculateAssessmentScore(candidate, req);
  const expScore = 1 - Math.exp(-candidate.experienceYearsRelevant / 5);
  const recencyScore = Math.exp(-candidate.lastRelevantMonthsAgo / 24);
  const distScore = calculateDistanceScore(candidate, req);
  const availScore = req.shiftRequirements.length > 0
    ? candidate.availability.filter(a => req.shiftRequirements.includes(a)).length / req.shiftRequirements.length
    : 1;
  const bonusScore = calculateBonusScore(candidate, req);

  const features: ScoreFeatures = {
    SKILLS: skillsResult.score,
    ASSESS: assessResult.score,
    EXP: expScore,
    RECENCY: recencyScore,
    DIST: distScore,
    AVAIL: availScore,
    BONUS: bonusScore
  };

  // Calculate weighted total
  const weights = WEIGHTS[req.roleFamily];
  const total = Math.round(
    features.SKILLS * weights.SKILLS +
    features.ASSESS * weights.ASSESS +
    features.EXP * weights.EXP +
    features.RECENCY * weights.RECENCY +
    features.DIST * weights.DIST +
    features.AVAIL * weights.AVAIL +
    features.BONUS * weights.BONUS
  );

  // Determine confidence
  let confidence: 'High' | 'Medium' | 'Low' = 'Medium';
  if (skillsResult.coverage >= 0.8 && assessResult.score >= 0.7 && candidate.experienceYearsRelevant >= 2) {
    confidence = 'High';
  } else if (skillsResult.coverage < 0.5 || assessResult.score < 0.5) {
    confidence = 'Low';
  }

  // Generate contributions
  const contributions: string[] = [];
  if (features.SKILLS >= 0.7) {
    contributions.push(`Strong skills match (${Math.round(skillsResult.coverage * 100)}% must-haves)`);
  }
  if (features.ASSESS >= 0.8) {
    const tier = toAssessmentTier(assessResult.score);
    contributions.push(`Assessment: ${formatTier(tier)}`);
  }
  if (candidate.experienceYearsRelevant >= 5) {
    contributions.push(`${candidate.experienceYearsRelevant} years relevant experience`);
  }
  if (features.DIST >= 0.9) {
    contributions.push('Ideal commute distance');
  }
  if (candidate.isSilverMedalist) {
    contributions.push('Silver medalist from previous requisition');
  }

  return {
    candId: candidate.candId,
    reqId: req.reqId,
    total,
    features,
    confidence,
    contributions,
    modelVersion: MODEL_VERSION,
    calculatedAt: new Date().toISOString(),
    mustHaveCoverage: skillsResult.coverage,
    roleBlendAssess: assessResult.roleBlend
  };
}

export function rankCandidates(
  cands: Candidate[],
  req: Requisition
): { ordered: ScoreRecord[]; excluded: { candId: string; reason: string }[] } {
  const scored: ScoreRecord[] = [];
  const excluded: { candId: string; reason: string }[] = [];

  // Score all candidates
  for (const cand of cands) {
    const score = scoreCandidate(cand, req);
    if (score.total === 0 && score.contributions[0]?.startsWith('Excluded:')) {
      excluded.push({
        candId: cand.candId,
        reason: score.contributions[0].replace('Excluded: ', '')
      });
    } else {
      scored.push(score);
    }
  }

  // Sort with tie-breakers
  const prng = new PRNG(req.reqId + '_SORT');
  scored.sort((a, b) => {
    // Primary: total score
    if (b.total !== a.total) return b.total - a.total;

    // Tie-breaker 1: role blend assessment
    if (b.roleBlendAssess !== a.roleBlendAssess) {
      return b.roleBlendAssess - a.roleBlendAssess;
    }

    // Tie-breaker 2: must-have coverage
    if (b.mustHaveCoverage !== a.mustHaveCoverage) {
      return b.mustHaveCoverage - a.mustHaveCoverage;
    }

    // Tie-breaker 3: application timestamp
    const candA = cands.find(c => c.candId === a.candId);
    const candB = cands.find(c => c.candId === b.candId);
    if (candA?.applicationTimestamp && candB?.applicationTimestamp) {
      return candA.applicationTimestamp.localeCompare(candB.applicationTimestamp);
    }

    // Final: stable random
    return prng.random() - 0.5;
  });

  return { ordered: scored, excluded };
}