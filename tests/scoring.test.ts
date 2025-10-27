import { describe, it, expect } from 'vitest';
import { scoreCandidate, rankCandidates } from '../src/scoring';
import { Candidate, Requisition } from '../src/types';

describe('Scoring Engine', () => {
  const mockReq: Requisition = {
    reqId: 'TEST_REQ_001',
    roleFamily: 'Build',
    title: 'Test Position',
    city: 'TestCity',
    state: 'TX',
    postedDate: '2025-10-15',
    jobId: 'TEST001',
    category: 'Test',
    company: 'Lennar',
    jdSummary: 'Test summary',
    responsibilities: [],
    requirements: [],
    mustHaves: ['Skill1', 'Skill2', 'Skill3'],
    niceToHaves: ['Nice1', 'Nice2'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence'],
    commutePolicy: { mode: 'miles', max: 60 }
  };

  const mockCandidate: Candidate = {
    candId: 'CAND_001',
    name: 'Test Candidate',
    email: 'test@example.com',
    location: {
      city: 'TestCity',
      state: 'TX',
      milesToWorksite: 20,
      minutesToWorksite: 30
    },
    workAuth: 'US Citizen',
    licenses: ['Valid Driver\'s License'],
    availability: ['On-site presence'],
    resumeText: 'Skill1 experience, Skill2 expert',
    parsedSkills: ['Skill1', 'Skill2', 'Nice1'],
    roleAlignment: ['Build'],
    experienceYearsRelevant: 5,
    lastRelevantMonthsAgo: 6,
    assessment: {
      provider: 'Paradox',
      date: '2025-10-01',
      overallPercentile: 0.75,
      subscales: {
        safety: 0.8,
        problemSolving: 0.7,
        conscientiousness: 0.75
      }
    }
  };

  describe('scoreCandidate', () => {
    it('should score a qualified candidate', () => {
      const score = scoreCandidate(mockCandidate, mockReq);

      expect(score.candId).toBe('CAND_001');
      expect(score.reqId).toBe('TEST_REQ_001');
      expect(score.total).toBeGreaterThan(0);
      expect(score.total).toBeLessThanOrEqual(100);
    });

    it('should exclude candidates without required licenses', () => {
      const candidate = { ...mockCandidate, licenses: [] };
      const score = scoreCandidate(candidate, mockReq);

      expect(score.total).toBe(0);
      expect(score.contributions[0]).toContain('Excluded');
    });

    it('should calculate feature scores correctly', () => {
      const score = scoreCandidate(mockCandidate, mockReq);

      // Skills score should be > 0 since candidate has 2 of 3 must-haves
      expect(score.features.SKILLS).toBeGreaterThan(0);
      expect(score.features.SKILLS).toBeLessThanOrEqual(1);

      // Assessment score should match the max of overall or role blend
      expect(score.features.ASSESS).toBeLessThanOrEqual(1);

      // Distance score should be good for 20 miles
      expect(score.features.DIST).toBeGreaterThan(0.5);
    });

    it('should normalize scores between 0 and 100', () => {
      const candidates = [mockCandidate];
      const { ordered } = rankCandidates(candidates, mockReq);

      ordered.forEach(score => {
        expect(score.total).toBeGreaterThanOrEqual(0);
        expect(score.total).toBeLessThanOrEqual(100);
      });
    });
  });

  describe('rankCandidates', () => {
    it('should handle tie-breaking correctly', () => {
      const cand1 = { ...mockCandidate, candId: 'CAND_001', applicationTimestamp: '2025-10-01T10:00:00' };
      const cand2 = { ...mockCandidate, candId: 'CAND_002', applicationTimestamp: '2025-10-01T09:00:00' };

      const { ordered } = rankCandidates([cand1, cand2], mockReq);

      // Earlier application should win tiebreaker if scores are equal
      if (ordered[0].total === ordered[1].total) {
        expect(ordered[0].candId).toBe('CAND_002');
      }
    });

    it('should separate eligible and excluded candidates', () => {
      const eligible = mockCandidate;
      const excluded = { ...mockCandidate, candId: 'CAND_002', workAuth: 'H1B Visa' };

      const result = rankCandidates([eligible, excluded], mockReq);

      expect(result.ordered).toHaveLength(1);
      expect(result.excluded).toHaveLength(1);
      expect(result.excluded[0].candId).toBe('CAND_002');
    });
  });
});