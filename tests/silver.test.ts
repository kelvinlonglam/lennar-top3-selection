import { describe, it, expect } from 'vitest';
import { recommendSilverForReq, addSilverToReqPool, getSilverMedalistInfo } from '../src/silver';
import { Candidate, Requisition } from '../src/types';

describe('Silver Medalists System', () => {
  const mockReq: Requisition = {
    reqId: 'REQ_001',
    roleFamily: 'Build',
    title: 'Construction Manager',
    city: 'TestCity',
    state: 'TX',
    postedDate: '2025-10-15',
    jobId: 'TEST001',
    category: 'Construction',
    company: 'Lennar',
    jdSummary: 'Test',
    responsibilities: [],
    requirements: [],
    mustHaves: ['Safety', 'Schedule Management'],
    niceToHaves: ['Procore'],
    licensesRequired: ['Valid Driver\'s License'],
    shiftRequirements: ['On-site presence'],
    commutePolicy: { mode: 'miles', max: 60 }
  };

  const createSilverCandidate = (id: string): Candidate => ({
    candId: id,
    name: `Silver Candidate ${id}`,
    email: `silver${id}@example.com`,
    location: { city: 'TestCity', state: 'TX', milesToWorksite: 20, minutesToWorksite: 30 },
    workAuth: 'US Citizen',
    licenses: ['Valid Driver\'s License'],
    availability: ['On-site presence'],
    resumeText: 'Safety expert, Schedule Management professional',
    parsedSkills: ['Safety', 'Schedule Management', 'Procore'],
    roleAlignment: ['Build'],
    experienceYearsRelevant: 5,
    lastRelevantMonthsAgo: 2,
    assessment: {
      provider: 'Paradox',
      date: '2025-10-01',
      overallPercentile: 0.85,
      subscales: { safety: 0.9, problemSolving: 0.8, conscientiousness: 0.85 }
    },
    isSilverMedalist: true,
    silverSourceReqId: 'OLD_REQ_001',
    silverTags: ['Runner-up', 'Strong technical skills']
  });

  describe('recommendSilverForReq', () => {
    it('should recommend qualified silver medalists', () => {
      const silverPool = [
        createSilverCandidate('SILVER_001'),
        createSilverCandidate('SILVER_002'),
        { ...createSilverCandidate('SILVER_003'), workAuth: 'H1B Visa' } // Should be excluded
      ];

      const { candidates, scores } = recommendSilverForReq(mockReq, silverPool, 5);

      expect(candidates.length).toBe(2); // Only 2 should pass gates
      expect(scores.length).toBe(2);
      expect(candidates.every(c => c.isSilverMedalist)).toBe(true);
    });

    it('should respect limit parameter', () => {
      const silverPool = Array.from({ length: 10 }, (_, i) =>
        createSilverCandidate(`SILVER_${i}`)
      );

      const { candidates } = recommendSilverForReq(mockReq, silverPool, 3);

      expect(candidates.length).toBeLessThanOrEqual(3);
    });

    it('should return empty arrays for no matches', () => {
      const silverPool = [
        { ...createSilverCandidate('SILVER_001'), licenses: [] } // Missing license
      ];

      const { candidates, scores } = recommendSilverForReq(mockReq, silverPool, 5);

      expect(candidates).toHaveLength(0);
      expect(scores).toHaveLength(0);
    });
  });

  describe('addSilverToReqPool', () => {
    it('should add silver medalist to requisition pool', () => {
      const silver = createSilverCandidate('SILVER_001');
      const existingCandidates: Candidate[] = [
        { ...createSilverCandidate('CAND_001'), isSilverMedalist: false }
      ];

      const updated = addSilverToReqPool(silver, 'REQ_001', existingCandidates);

      expect(updated).toHaveLength(2);
      expect(updated[1].candId).toContain('SILVER_001');
      expect(updated[1].candId).toContain('REQ_001');
    });

    it('should not add duplicate candidates', () => {
      const silver = createSilverCandidate('SILVER_001');
      const existingCandidates = [silver];

      const updated = addSilverToReqPool(silver, 'REQ_001', existingCandidates);

      expect(updated).toHaveLength(1);
    });

    it('should update timestamp when adding', () => {
      const silver = createSilverCandidate('SILVER_001');
      const updated = addSilverToReqPool(silver, 'REQ_001', []);

      expect(updated[0].applicationTimestamp).toBeDefined();
    });
  });

  describe('getSilverMedalistInfo', () => {
    it('should return silver medalist info', () => {
      const silver = createSilverCandidate('SILVER_001');
      const info = getSilverMedalistInfo(silver);

      expect(info).not.toBeNull();
      expect(info?.tags).toEqual(['Runner-up', 'Strong technical skills']);
      expect(info?.sourceReq).toBe('OLD_REQ_001');
      expect(info?.description).toContain('Runner-up');
    });

    it('should return null for non-silver candidates', () => {
      const regular: Candidate = {
        ...createSilverCandidate('CAND_001'),
        isSilverMedalist: false,
        silverSourceReqId: undefined,
        silverTags: undefined
      };

      const info = getSilverMedalistInfo(regular);

      expect(info).toBeNull();
    });
  });
});