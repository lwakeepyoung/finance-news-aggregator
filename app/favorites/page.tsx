'use client';

import { Star } from 'lucide-react';
import { useFavorites } from '@/hooks/useFavorites';
import { NewsCard } from '@/components/NewsCard';
import type { NewsItem } from '@/lib/types';
import Link from 'next/link';

export default function FavoritesPage() {
  const {
    favorites,
    isFavorited,
    addFavorite,
    removeFavorite,
    clearFavorites,
    favoriteCount,
  } = useFavorites();

  const handleToggleFavorite = (id: string) => {
    if (isFavorited(id)) {
      removeFavorite(id);
    } else {
      const newsItem = favorites.find((fav) => fav.id === id);
      if (newsItem) {
        addFavorite(newsItem);
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold flex items-center gap-2 mb-1">
                <Star className="h-6 w-6 text-yellow-500 dark:text-yellow-400" />
                我的收藏
              </h1>
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/" className="hover:text-primary transition-colors">
                  首页
                </Link>
                <Link
                  href="/favorites"
                  className="hover:text-primary transition-colors text-primary font-semibold"
                >
                  收藏
                </Link>
                <Link href="/history" className="hover:text-primary transition-colors">
                  历史
                </Link>
              </nav>
            </div>
            <span className="text-sm text-muted-foreground">
              {favoriteCount} 条新闻
            </span>
          </div>
        </div>
      </header>

      {/* Actions */}
      <div className="border-b bg-background/95">
        <div className="container mx-auto px-4 py-2 flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {favoriteCount > 0
              ? `${favoriteCount} 条收藏`
              : '暂无收藏'
            }
          </span>
          {favoriteCount > 0 && (
            <button
              onClick={clearFavorites}
              className="text-sm text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 px-3 py-1 rounded-md transition-colors"
            >
              清除所有
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <Star className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <div>
              <h2 className="text-xl font-semibold mb-2">暂无收藏</h2>
              <p className="text-muted-foreground">
                收藏的新闻将显示在这里，方便你随时查看。
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {favorites.map((item) => (
              <NewsCard
                key={item.id}
                news={item}
                isFavorited={isFavorited(item.id)}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
