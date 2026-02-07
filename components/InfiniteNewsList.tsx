'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { useEffect, useState } from 'react';
import { NewsCard } from './NewsCard';
import { fetchNews } from '@/lib/api';
import type { NewsItem, NewsCategory } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';
import { useFavorites } from '@/hooks/useFavorites';

interface InfiniteNewsListProps {
  initialCategory?: NewsCategory;
  initialQuery?: string;
}

export function InfiniteNewsList({ initialCategory = 'all', initialQuery = '' }: InfiniteNewsListProps) {
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>(initialCategory);
  const { favorites, addFavorite, removeFavorite, isFavorited } = useFavorites();

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['news', selectedCategory, initialQuery],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await fetchNews({
        page: pageParam,
        pageSize: 20,
        category: selectedCategory !== 'all' ? selectedCategory : undefined,
      });
      return {
        items: response.items,
        page: response.page,
        totalPages: response.totalPages,
      };
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      if (lastPage.page < lastPage.totalPages) {
        return lastPage.page + 1;
      }
      return undefined;
    },
  });

  const { ref, inView } = useInView({
    threshold: 0.1,
    rootMargin: '200px',
  });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten all pages into a single array
  const allNews = data?.pages.flatMap((page) => page.items) || [];

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {['all', 'stock', 'market', 'macro', 'company', 'industry', 'concept'].map((cat) => (
            <div key={cat} className="h-8 w-20 bg-muted rounded animate-pulse" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="border rounded-lg p-4 bg-card">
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

  if (isError) {
    return (
      <div className="text-center py-12">
        <div className="text-destructive text-lg mb-2">加载失败</div>
        <div className="text-muted-foreground text-sm mb-4">
          {(error as Error).message}
        </div>
        <button
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
        >
          重新加载
        </button>
      </div>
    );
  }

  // Get available categories from current data
  const categories = [
    'all',
    ...Array.from(new Set(allNews.map((item) => item.category))),
  ] as NewsCategory[];

  // Filter news by selected category
  const filteredNews =
    selectedCategory === 'all'
      ? allNews
      : allNews.filter((item) => item.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2">
        {categories.map((category) => (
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
        <>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredNews.map((item) => (
              <NewsCard
                key={item.id}
                news={item}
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

          {/* Loading Indicator */}
          <div ref={ref} className="flex justify-center py-8">
            {isFetchingNextPage ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-muted-foreground">加载中...</span>
              </div>
            ) : !hasNextPage ? (
              <span className="text-sm text-muted-foreground">没有更多新闻了</span>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
