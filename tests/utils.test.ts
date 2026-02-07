import { describe, it, expect } from 'vitest';
import { formatDate, estimateReadingTime } from '../lib/utils';

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2024-01-15T10:30:00');
      const formatted = formatDate(date.toISOString());
      expect(formatted).toBeDefined();
      expect(typeof formatted).toBe('string');
    });

    it('should handle invalid date', () => {
      const formatted = formatDate('invalid-date');
      expect(formatted).toBe('Invalid Date');
    });
  });

  describe('estimateReadingTime', () => {
    it('should estimate reading time for short content', () => {
      const content = 'This is a short article.';
      const time = estimateReadingTime(content);
      expect(time).toBe('1分钟');
    });

    it('should estimate reading time for longer content', () => {
      const content = 'Word '.repeat(500); // 2500 characters
      const time = estimateReadingTime(content);
      expect(time).toContain('分钟');
    });

    it('should handle empty content', () => {
      const time = estimateReadingTime('');
      expect(time).toBe('1分钟');
    });
  });
});
