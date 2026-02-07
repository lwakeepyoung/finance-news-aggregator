'use client';

import { useState, useEffect } from 'react';
import type { NewsItem } from '@/lib/types';

const HISTORY_KEY = 'finance-news-history';
const MAX_HISTORY = 100;

interface HistoryItem extends NewsItem {
  viewedAt: number; // timestamp
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryItem[]>([]);

  // 加载历史记录
  useEffect(() => {
    try {
      const stored = localStorage.getItem(HISTORY_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setHistory(parsed);
      }
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  }, []);

  // 保存历史记录
  const saveHistory = (newHistory: HistoryItem[]) => {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(newHistory));
      setHistory(newHistory);
    } catch (error) {
      console.error('Failed to save history:', error);
    }
  };

  // 添加到历史记录
  const addToHistory = (news: NewsItem) => {
    const newItem: HistoryItem = {
      ...news,
      viewedAt: Date.now(),
    };

    // 检查是否已存在，如果存在则移除旧的
    const filtered = history.filter((item) => item.id !== news.id);

    // 添加新记录到开头
    const newHistory = [newItem, ...filtered].slice(0, MAX_HISTORY);
    saveHistory(newHistory);
  };

  // 获取历史记录
  const getHistory = (): HistoryItem[] => {
    return history;
  };

  // 清除历史记录
  const clearHistory = () => {
    saveHistory([]);
  };

  // 删除单条历史记录
  const removeFromHistory = (id: string) => {
    const filtered = history.filter((item) => item.id !== id);
    saveHistory(filtered);
  };

  return {
    history,
    addToHistory,
    getHistory,
    clearHistory,
    removeFromHistory,
  };
}
