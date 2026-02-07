import { describe, it, expect, vi } from 'vitest';
import { fetchNews, fetchNewsById, dataSourceManager } from '../lib/api';

describe('API', () => {
  describe('DataSourceManager', () => {
    it('should have dataSourceManager instance', () => {
      expect(dataSourceManager).toBeDefined();
    });
  });

  describe('fetchNews', () => {
    it('should be a function', () => {
      expect(typeof fetchNews).toBe('function');
    });
  });

  describe('fetchNewsById', () => {
    it('should be a function', () => {
      expect(typeof fetchNewsById).toBe('function');
    });
  });
});
