/**
 * 收藏Hook
 * 使用localStorage存储收藏的新闻
 */

'use client';

import { useState, useEffect, useCallback } from 'react';
import type { NewsItem } from '@/lib/types';

export interface UseFavoritesReturn {
  /** 收藏的新闻列表 */
  favorites: NewsItem[];
  /** 是否已收藏 */
  isFavorited: (id: string) => boolean;
  /** 添加到收藏 */
  addFavorite: (news: NewsItem) => void;
  /** 取消收藏 */
  removeFavorite: (id: string) => void;
  /** 清除所有收藏 */
  clearFavorites: () => void;
  /** 收藏数量 */
  favoriteCount: number;
}

const FAVORITES_KEY = 'finance_news_favorites';
const MAX_FAVORITES = 500;

/**
 * 收藏Hook
 */
export function useFavorites(): UseFavoritesReturn {
  const [favorites, setFavorites] = useState<NewsItem[]>([]);
  const [favoriteCount, setFavoriteCount] = useState(0);

  // 从localStorage加载收藏
  useEffect(() => {
    try {
      const stored = localStorage.getItem(FAVORITES_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as NewsItem[];
        setFavorites(parsed);
        setFavoriteCount(parsed.length);
      }
    } catch (error) {
      console.error('[useFavorites] Failed to load favorites:', error);
    }
  }, []);

  // 保存收藏到localStorage
  const saveFavorites = useCallback((newsItems: NewsItem[]) => {
    try {
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(newsItems));
      setFavorites(newsItems);
      setFavoriteCount(newsItems.length);
    } catch (error) {
      console.error('[useFavorites] Failed to save favorites:', error);
    }
  }, []);

  // 检查是否已收藏
  const isFavorited = useCallback((id: string): boolean => {
    return favorites.some((fav) => fav.id === id);
  }, [favorites]);

  // 添加到收藏
  const addFavorite = useCallback((news: NewsItem) => {
    if (isFavorited(news.id)) {
      console.log('[useFavorites] News already favorited:', news.id);
      return;
    }

    // 检查是否超过最大收藏数量
    if (favorites.length >= MAX_FAVORITES) {
      console.warn('[useFavorites] Maximum favorites reached:', MAX_FAVORITES);
      // 可以选择移除最早的收藏或显示提示
      return;
    }

    const newFavorites = [news, ...favorites];
    saveFavorites(newFavorites);
  }, [favorites, isFavorited, saveFavorites]);

  // 取消收藏
  const removeFavorite = useCallback((id: string) => {
    if (!isFavorited(id)) {
      console.log('[useFavorites] News not in favorites:', id);
      return;
    }

    const newFavorites = favorites.filter((fav) => fav.id !== id);
    saveFavorites(newFavorites);
  }, [favorites, isFavorited, saveFavorites]);

  // 清除所有收藏
  const clearFavorites = useCallback(() => {
    if (favorites.length === 0) {
      return;
    }

    if (confirm('确定要清除所有收藏吗？')) {
      saveFavorites([]);
    }
  }, [favorites, saveFavorites]);

  return {
    favorites,
    isFavorited,
    addFavorite,
    removeFavorite,
    clearFavorites,
    favoriteCount,
  };
}
