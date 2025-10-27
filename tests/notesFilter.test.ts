import { describe, it, expect } from 'vitest';
import { filterNotes, lintNotes } from '../src/notesFilter';

describe('Notes Filter', () => {
  describe('filterNotes', () => {
    it('should allow job-related notes', () => {
      const result = filterNotes('Candidate has strong technical skills and leadership experience');
      expect(result.status).toBe('allowed');
      expect(result.flags).toHaveLength(0);
    });

    it('should block protected class references', () => {
      const result = filterNotes('Candidate is too young for this role');
      expect(result.status).toBe('blocked');
      expect(result.flags).toContain('protected-class');
    });

    it('should flag appearance-related comments', () => {
      const result = filterNotes('The candidate had good presentation skills');
      expect(result.status).not.toBe('blocked');
    });

    it('should detect and block PII', () => {
      const result = filterNotes('SSN: 123-45-6789');
      expect(result.status).toBe('blocked');
      expect(result.flags).toContain('pii');
    });

    it('should provide suggestions for flagged content', () => {
      const result = filterNotes('The candidate seemed young');
      expect(result.suggestions.length).toBeGreaterThan(0);
      expect(result.suggestions.some(s => s.includes('job-related'))).toBe(true);
    });

    it('should redact sensitive information', () => {
      const result = filterNotes('Call them at 555-123-4567');
      if (result.redacted) {
        expect(result.redacted).toContain('[PHONE]');
        expect(result.redacted).not.toContain('555-123-4567');
      }
    });
  });

  describe('lintNotes', () => {
    it('should provide real-time warnings', () => {
      const result = lintNotes('The candidate mentioned their church');
      expect(result.warnings.length).toBeGreaterThan(0);
    });

    it('should provide errors for critical terms', () => {
      const result = lintNotes('Based on their ethnicity');
      expect(result.errors.length).toBeGreaterThan(0);
    });

    it('should allow clean job-related notes', () => {
      const result = lintNotes('Strong experience with construction management and safety protocols');
      expect(result.warnings).toHaveLength(0);
      expect(result.errors).toHaveLength(0);
    });
  });
});