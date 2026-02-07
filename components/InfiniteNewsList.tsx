'use client';

import { useInfiniteQuery } from '@tanstack/react-query';
import { useInView } from 'react-intersection-observer';
import { useEffect, useState } from 'react';
import { NewsCard } from './NewsCard';
import { SkeletonCard } from './SkeletonCard';
import { fetchNews } from '@/lib/api';
import type { NewsItem, NewsCategory } from '@/lib/types';
import { CATEGORY_LABELS } from '@/lib/types';
import { useFavorites } from '@/hooks/useFavorites';
import { Newspaper } from 'lucide-react';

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
      <div className="space-y-6">
        {/* Category tabs skeleton */}
        <div className="flex flex-wrap gap-2">
          {['all', 'stock', 'market', 'macro', 'company', 'industry', 'concept'].map((cat) => (
            <div key={cat} className="h-10 w-24 bg-muted rounded animate-pulse" />
          ))}
        </div>
        
        {/* News grid skeleton */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <SkeletonCard key={i} />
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
      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full font-medium text-sm transition-all duration-200 ${
              selectedCategory === category
                ? 'bg-primary text-primary-foreground shadow-md ring-2 ring-primary ring-offset-2'
                : 'bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground'
            }`}
          >
            {CATEGORY_LABELS[category]}
          </button>
        ))}
      </div>

      {/* News Grid */}
      {filteredNews.length === 0 ? (
        <div className="text-center py-16">
          <Newspaper className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
          <h3 className="text-xl font-semibold mb-2 text-foreground">暂无新闻</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            {selectedCategory !== 'all' 
              ? `当前分类 "${CATEGORY_LABELS[selectedCategory]}" 暂无新闻，请尝试其他分类` 
              : '暂无新闻数据，请稍后刷新页面重试'}
          </p>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              刷新页面
            </button>
            {selectedCategory !== 'all' && (
              <button
                onClick={() => setSelectedCategory('all')}
                className="px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
              >
                查看全部
              </button>
            )}
          </div>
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
          <div ref={ref} className="flex justify-center py-10">
            {isFetchingNextPage ? (
              <div className="flex flex-col items-center gap-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
                <span className="text-sm text-muted-foreground">正在加载更多新闻...</span>
              </div>
            ) : !hasNextPage ? (
              <div className="flex flex-col items-center gap-2 text-muted-foreground">
                <div className="w-12 h-px bg-border" />
                <span className="text-sm">没有更多新闻了</span>
              </div>
            ) : (
              <div className="h-4" />
            )}
          </div>
        </>
      )}
    </div>
  );
}
