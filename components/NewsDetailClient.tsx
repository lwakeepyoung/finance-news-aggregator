'use client';

import { useEffect } from 'react';
import { useHistory } from '@/hooks/useHistory';
import type { NewsItem } from '@/lib/types';

interface NewsDetailClientProps {
  news: NewsItem;
}

export function NewsDetailClient({ news }: NewsDetailClientProps) {
  const { addToHistory } = useHistory();

  useEffect(() => {
    // 当新闻详情页面加载时，添加到历史记录
    addToHistory(news);
  }, [news, addToHistory]);

  return null; // 这个组件不需要渲染任何内容
}
