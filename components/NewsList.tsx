'use client';

import { useState } from 'react';
import type { NewsItem, NewsCategory } from '@/lib/types';
import { NewsCard } from './NewsCard';
import { CATEGORY_LABELS } from '@/lib/types';
import { useFavorites } from '@/hooks/useFavorites';

interface NewsListProps {
  news: NewsItem[];
  loading?: boolean;
  /** 搜索匹配项映射（用于高亮） */
  highlightMatchesMap?: Map<string, any>;
}

export function NewsList({ news, loading, highlightMatchesMap }: NewsListProps) {
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('all');
  const { favorites, addFavorite, removeFavorite, isFavorited } = useFavorites();

  // 按分类筛选
  const filteredNews = selectedCategory === 'all'
    ? news
    : news.filter(item => item.category === selectedCategory);

  // 获取所有可用分类
  const categories = ['all', ...Array.from(new Set(news.map(item => item.category)))] as NewsCategory[];

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {categories.map(cat => (
            <div
              key={cat}
              className="h-8 w-20 bg-muted rounded animate-pulse"
            />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div
              key={i}
              className="border rounded-lg p-4 bg-card"
            >
              <div className="h-4 w-24 bg-muted rounded mb-4 animate-pulse" />
              <div className="h-6 w-full bg-muted rounded mb-2 animate-pulse" />
              <div className="h-4 w-full bg-muted rounded mb-2 animate-pulse" />
              <div className="h-4 w-3/4 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-md transition-colors ${
              selectedCategory === category
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
            }`}
          >
            {CATEGORY_LABELS[category]}
          </button>
        ))}
      </div>

      {/* News Grid */}
      {filteredNews.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>暂无新闻</p>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredNews.map(item => (
            <NewsCard
              key={item.id}
              news={item}
              highlightMatches={highlightMatchesMap?.get(item.id)}
              isFavorited={isFavorited(item.id)}
              onToggleFavorite={(favorited) => {
                if (favorited) {
                  addFavorite(item);
                } else {
                  removeFavorite(item.id);
                }
              }}
            />
          ))}
        </div>
      )}

      {/* Load More Button (Placeholder) */}
      {filteredNews.length > 0 && (
        <div className="text-center pt-8">
          <button className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors">
            加载更多
          </button>
        </div>
      )}
    </div>
  );
}
