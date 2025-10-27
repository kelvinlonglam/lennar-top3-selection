import { describe, it, expect } from 'vitest';
import {
  createScheduleLink,
  submitScheduleResponses,
  expireScheduleLink,
  validateScheduleLink,
  getScheduleLinkByToken
} from '../src/scheduling';
import { ScheduleLink } from '../src/types';

describe('Scheduling System', () => {
  const mockReq = {
    reqId: 'REQ_001',
    roleFamily: 'Build' as const,
    title: 'Test Position',
    city: 'TestCity',
    state: 'TX',
    postedDate: '2025-10-15',
    jobId: 'TEST001',
    category: 'Test',
    company: 'Lennar' as const,
    jdSummary: 'Test',
    responsibilities: [],
    requirements: [],
    mustHaves: [],
    niceToHaves: [],
    licensesRequired: [],
    shiftRequirements: [],
    commutePolicy: { mode: 'miles' as const, max: 60 }
  };

  const mockCandidate = {
    candId: 'CAND_001',
    name: 'Test Candidate',
    email: 'test@example.com',
    location: { city: 'Test', state: 'TX' },
    workAuth: 'US Citizen',
    licenses: [],
    availability: [],
    resumeText: 'Test resume',
    parsedSkills: [],
    roleAlignment: ['Build' as const],
    experienceYearsRelevant: 5,
    lastRelevantMonthsAgo: 0,
    assessment: {
      provider: 'Paradox' as const,
      date: '2025-10-01',
      overallPercentile: 0.75,
      subscales: {}
    }
  };

  describe('createScheduleLink', () => {
    it('should create a valid schedule link', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'John Doe', 45);

      expect(link.id).toBeTruthy();
      expect(link.token).toBeTruthy();
      expect(link.reqId).toBe('REQ_001');
      expect(link.candId).toBe('CAND_001');
      expect(link.hmName).toBe('John Doe');
      expect(link.durationMin).toBe(45);
      expect(link.status).toBe('OPEN');
    });

    it('should generate unique tokens', () => {
      const link1 = createScheduleLink(mockReq, mockCandidate, 'HM1', 45);
      const link2 = createScheduleLink(mockReq, mockCandidate, 'HM2', 45);

      expect(link1.token).not.toBe(link2.token);
    });

    it('should include default HM windows', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'HM', 45);

      expect(link.hmWindows).toBeDefined();
      expect(link.hmWindows!.length).toBeGreaterThan(0);
    });
  });

  describe('submitScheduleResponses', () => {
    it('should update link status to SUBMITTED', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'HM', 45);
      const responses = [
        { startISO: '2025-10-20T09:00:00', endISO: '2025-10-20T10:00:00' }
      ];

      const updated = submitScheduleResponses(link, responses);

      expect(updated.status).toBe('SUBMITTED');
      expect(updated.responses).toEqual(responses);
    });

    it('should throw error if link is not OPEN', () => {
      const link: ScheduleLink = {
        ...createScheduleLink(mockReq, mockCandidate, 'HM', 45),
        status: 'SUBMITTED'
      };

      expect(() => {
        submitScheduleResponses(link, []);
      }).toThrow('This scheduling link is no longer open');
    });
  });

  describe('expireScheduleLink', () => {
    it('should change status to EXPIRED', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'HM', 45);
      const expired = expireScheduleLink(link);

      expect(expired.status).toBe('EXPIRED');
    });
  });

  describe('validateScheduleLink', () => {
    it('should validate OPEN links as valid', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'HM', 45);
      const validation = validateScheduleLink(link);

      expect(validation.valid).toBe(true);
    });

    it('should invalidate SUBMITTED links', () => {
      const link: ScheduleLink = {
        ...createScheduleLink(mockReq, mockCandidate, 'HM', 45),
        status: 'SUBMITTED'
      };

      const validation = validateScheduleLink(link);

      expect(validation.valid).toBe(false);
      expect(validation.message).toContain('already been submitted');
    });

    it('should invalidate old links', () => {
      const link = createScheduleLink(mockReq, mockCandidate, 'HM', 45);
      // Set created date to 8 days ago
      const oldDate = new Date();
      oldDate.setDate(oldDate.getDate() - 8);
      link.createdAt = oldDate.toISOString();

      const validation = validateScheduleLink(link);

      expect(validation.valid).toBe(false);
      expect(validation.message).toContain('expired after 7 days');
    });
  });

  describe('getScheduleLinkByToken', () => {
    it('should find link by token', () => {
      const link1 = createScheduleLink(mockReq, mockCandidate, 'HM1', 45);
      const link2 = createScheduleLink(mockReq, mockCandidate, 'HM2', 45);
      const links = [link1, link2];

      const found = getScheduleLinkByToken(links, link1.token);

      expect(found).toBe(link1);
    });

    it('should return undefined for non-existent token', () => {
      const links = [createScheduleLink(mockReq, mockCandidate, 'HM', 45)];
      const found = getScheduleLinkByToken(links, 'invalid-token');

      expect(found).toBeUndefined();
    });
  });
});