/**
 * 新闻搜索Hook
 * 使用fuse.js实现客户端搜索
 */

'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import Fuse from 'fuse.js';
import type { NewsItem } from '@/lib/types';

export interface UseNewsSearchOptions {
  /** 搜索延迟（毫秒） */
  debounceMs?: number;
  /** 最小搜索字符长度 */
  minQueryLength?: number;
  /** 是否包含分数 */
  includeScore?: boolean;
  /** 是否包含匹配位置 */
  includeMatches?: boolean;
}

export interface UseNewsSearchReturn {
  /** 搜索关键词 */
  query: string;
  /** 设置搜索关键词 */
  setQuery: (query: string) => void;
  /** 搜索结果 */
  results: NewsItem[];
  /** 搜索结果包含匹配信息 */
  resultsWithMatches: Array<{
    item: NewsItem;
    matches?: any;
  }>;
  /** 是否有搜索结果 */
  hasResults: boolean;
  /** 是否正在搜索 */
  isSearching: boolean;
  /** 是否有搜索关键词 */
  hasQuery: boolean;
}

/**
 * 新闻搜索Hook
 */
export function useNewsSearch(
  news: NewsItem[],
  options: UseNewsSearchOptions = {}
): UseNewsSearchReturn {
  const {
    debounceMs = 300,
    minQueryLength = 2,
    includeScore = true,
    includeMatches = true,
  } = options;

  const [query, setQueryState] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  // 创建Fuse实例（使用useMemo缓存）
  const fuse = useMemo(() => {
    if (!news || news.length === 0) return null;

    return new Fuse(news, {
      keys: [
        { name: 'title', weight: 2 },
        { name: 'description', weight: 1 },
        { name: 'source', weight: 0.5 },
      ],
      threshold: 0.3, // 匹配阈值
      ignoreLocation: true, // 忽略位置，提高匹配率
      includeScore,
      includeMatches,
      minMatchCharLength: minQueryLength,
    });
  }, [news, includeScore, includeMatches, minQueryLength]);

  // 实时搜索结果
  const searchResults = useMemo(() => {
    if (!fuse || !debouncedQuery || debouncedQuery.length < minQueryLength) {
      return [];
    }

    return fuse.search(debouncedQuery);
  }, [fuse, debouncedQuery, minQueryLength]);

  // 纯搜索结果
  const results = useMemo(() => {
    return searchResults.map((result) => result.item);
  }, [searchResults]);

  // 带匹配信息的搜索结果
  const resultsWithMatches = useMemo(() => {
    return searchResults.map((result) => ({
      item: result.item,
      matches: result.matches,
    }));
  }, [searchResults]);

  // 防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => clearTimeout(timer);
  }, [query, debounceMs]);

  // 搜索状态
  useEffect(() => {
    setIsSearching(debouncedQuery.length >= minQueryLength && !!fuse);
  }, [debouncedQuery, minQueryLength, fuse]);

  // 设置查询（使用useCallback避免不必要的重渲染）
  const setQuery = useCallback((newQuery: string) => {
    setQueryState(newQuery);
  }, []);

  const hasResults = results.length > 0;
  const hasQuery = debouncedQuery.length > 0;

  return {
    query: debouncedQuery,
    setQuery,
    results,
    resultsWithMatches,
    hasResults,
    isSearching,
    hasQuery,
  };
}

/**
 * 高亮搜索结果中的匹配文本
 */
export function highlightMatch(
  text: string,
  matches: Array<{ indices: readonly [number, number][]; key: string; value: string }>,
  query: string
): string {
  if (!matches || matches.length === 0 || !query) return text;

  let highlightedText = text;

  // 获取所有匹配位置
  const allIndices = matches.flatMap((match) =>
    match.indices.map(([start, end]) => ({ start, end }))
  );

  // 按位置排序
  allIndices.sort((a, b) => a.start - b.start);

  // 从后往前替换，避免索引偏移
  for (let i = allIndices.length - 1; i >= 0; i--) {
    const { start, end } = allIndices[i];
    const matchedText = text.substring(start, end);
    highlightedText =
      highlightedText.substring(0, start) +
      `<mark class="bg-yellow-200 dark:bg-yellow-600">${matchedText}</mark>` +
      highlightedText.substring(end);
  }

  return highlightedText;
}
