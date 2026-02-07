import { InfiniteNewsList } from '@/components/InfiniteNewsList';
import { NewsPageClient } from '@/components/NewsPageClient';

export const dynamic = 'force-dynamic';

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; page?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || '';
  const category = (resolvedParams.category as any) || 'all';

  // 如果有搜索查询，使用原来的 NewsPageClient（带搜索功能）
  // 否则使用新的 InfiniteNewsList（带无限滚动）
  if (query) {
    const { fetchNews } = await import('@/lib/api');
    const { items } = await fetchNews({
      category,
      query: query || undefined,
      page: 1,
      pageSize: 12,
    });

    return (
      <NewsPageClient
        initialNews={items}
        initialQuery={query}
        initialCategory={category}
      />
    );
  }

  // 无搜索查询时使用无限滚动
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">财经新闻聚合</h1>
              <nav className="flex items-center gap-4 text-sm">
                <a href="/" className="hover:text-primary transition-colors">
                  首页
                </a>
                <a href="/favorites" className="hover:text-primary transition-colors">
                  收藏
                </a>
                <a href="/history" className="hover:text-primary transition-colors">
                  历史
                </a>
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
        <InfiniteNewsList initialCategory={category} initialQuery={query} />
      </main>
    </div>
  );
}

