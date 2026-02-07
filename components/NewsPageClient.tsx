'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { SearchBar } from '@/components/SearchBar';
import { NewsList } from '@/components/NewsList';
import { useNewsSearch } from '@/hooks/useNewsSearch';
import type { NewsItem } from '@/lib/types';
import Link from 'next/link';

interface NewsPageClientProps {
  initialNews: NewsItem[];
  initialQuery: string;
  initialCategory: string;
}

export function NewsPageClient({
  initialNews,
  initialQuery,
  initialCategory,
}: NewsPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // 使用搜索Hook
  const {
    query,
    setQuery,
    results: searchResults,
    resultsWithMatches,
    hasResults,
    hasQuery,
  } = useNewsSearch(initialNews, {
    debounceMs: 300,
    minQueryLength: 2,
  });

  // 显示的新闻列表：如果有搜索关键词，显示搜索结果，否则显示全部新闻
  const displayNews = hasQuery ? searchResults : initialNews;

  // 搜索结果匹配项映射（用于高亮）
  const matchesMap = new Map(
    resultsWithMatches.map((result) => [result.item.id, result.matches])
  );

  const handleSearch = (query: string) => {
    setQuery(query);

    // 构建新的 URL 参数
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (initialCategory !== 'all') params.set('category', initialCategory);

    // 导航到新页面
    router.push(`/news?${params.toString()}`);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">财经新闻聚合</h1>
              <nav className="flex items-center gap-4 text-sm">
                <Link href="/" className="hover:text-primary transition-colors">
                  首页
                </Link>
                <Link href="/favorites" className="hover:text-primary transition-colors">
                  收藏
                </Link>
                <Link href="/history" className="hover:text-primary transition-colors">
                  历史
                </Link>
              </nav>
            </div>
            <div>
              <span className="text-sm text-muted-foreground">
                {new Date().getFullYear()} 财经新闻聚合
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Search Section */}
        <section className="mb-8">
          <SearchBar
            onSearch={handleSearch}
            initialValue={initialQuery}
            placeholder="搜索新闻标题、内容或来源..."
          />
        </section>

        {/* Search Status */}
        {hasQuery && (
          <div className="mb-4 text-sm text-muted-foreground">
            {hasResults ? (
              <span>找到 {searchResults.length} 条结果</span>
            ) : (
              <span>未找到匹配的新闻</span>
            )}
          </div>
        )}

          {/* News List */}
          <section>
            {displayNews.length > 0 ? (
              <NewsList news={displayNews} loading={false} highlightMatchesMap={matchesMap} />
            ) : hasQuery ? (
              <div className="text-center py-12">
                <div className="text-muted-foreground text-lg mb-2">未找到匹配的新闻</div>
                <div className="text-muted-foreground text-sm">
                  请尝试其他关键词或清除搜索
                </div>
              </div>
            ) : (
              <NewsList news={displayNews} loading={false} highlightMatchesMap={matchesMap} />
            )}
          </section>
      </main>
    </div>
  );
}
