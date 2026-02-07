'use client';

import { useRouter } from 'next/navigation';
import { SearchBar } from '@/components/SearchBar';
import { NewsList } from '@/components/NewsList';
import type { NewsItem } from '@/lib/types';
import Link from 'next/link';
import { NotificationManager } from '@/components/NotificationManager';

interface HomePageClientProps {
  featuredItems: NewsItem[];
  allNews: NewsItem[];
}

export default function HomePageClient({
  featuredItems,
  allNews,
}: HomePageClientProps) {
  const router = useRouter();

  const handleSearch = (query: string) => {
    // 构建新的 URL 参数
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    // 导航到新闻列表页面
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
                <Link
                  href="/"
                  className="hover:text-primary transition-colors"
                >
                  首页
                </Link>
                <Link
                  href="/favorites"
                  className="hover:text-primary transition-colors"
                >
                  收藏
                </Link>
                <Link
                  href="/history"
                  className="hover:text-primary transition-colors"
                >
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
        {/* Hero Section */}
        <section className="mb-8">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold mb-4">一站式财经资讯聚合</h2>
            <p className="text-muted-foreground text-lg">
              实时掌握市场动态，智能筛选重要资讯
            </p>
          </div>

          <div className="flex gap-6 mb-8">
            {/* Left */}
            <div className="flex-1">
              <div className="rounded-lg p-6 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg">
                <div className="mb-4">
                  <h3 className="font-bold text-2xl mb-2">实时快讯</h3>
                  <p className="text-sm">
                    实时更新市场动态，第一时间掌握投资机会
                  </p>
                </div>
                <div className="space-y-3">
                  <p className="text-sm">
                    <span className="font-semibold">📊 数据来源</span>
                  </p>
                  <div className="flex flex gap-2 mt-2">
                    <div className="flex-1 items-center gap-1">
                      <span className="h-4 w-1 text-blue-500">新浪财经</span>
                      <span className="text-xs text-muted-foreground">实时行情</span>
                    </div>
                    <div className="flex-1 items-center gap-1">
                      <span className="h-4 w-1 text-green-500">东方财富</span>
                      <span className="text-xs text-muted-foreground">7x24快讯</span>
                    </div>
                    <div className="flex-1 items-center gap-1">
                      <span className="h-4 w-1 text-purple-500">行业/板块</span>
                      <span className="text-xs text-muted-foreground">深度分析</span>
                    </div>
                  </div>
                </div>
                <Link
                  href="/news"
                  className="block w-full bg-primary text-primary-foreground py-2 px-4 rounded-lg hover:bg-primary/90 transition-colors text-center"
                >
                  查看全部新闻 →
                </Link>
              </div>
            </div>

            {/* Right */}
            <div className="flex-1">
              <div className="rounded-lg p-6 bg-gradient-to-br from-green-500 to-emerald-600 text-white shadow-lg">
                <div className="mb-4">
                  <h3 className="font-bold text-2xl mb-2">市场概况</h3>
                  <p className="text-sm">
                    上证指数、深证成指、创业板指实时行情
                  </p>
                </div>
                <div className="space-y-3">
                  <p className="text-sm">
                    <span className="font-semibold">📈 市场表现</span>
                  </p>
                  <div className="mt-4">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <h4 className="font-semibold">上证指数</h4>
                        <p className="text-xs text-muted-foreground">
                          最新：<span className="font-mono text-xs">3000.00</span>点
                        </p>
                      </div>
                      <div>
                        <h4 className="font-semibold">深证成指</h4>
                        <p className="text-xs text-muted-foreground">
                          最新：<span className="font-mono text-xs">9800.00</span>点
                        </p>
                      </div>
                    </div>
                  </div>
                  </div>
                </div>
              </div>

              <div className="rounded-lg p-6 bg-gradient-to-br from-yellow-500 to-orange-600 text-white shadow-lg">
                <div className="mb-4">
                  <h3 className="font-bold text-2xl mb-2">热门推荐</h3>
                  <p className="text-sm">
                    精选今日市场热点，智能推送重要资讯
                  </p>
                </div>
                 <div className="space-y-3">
                   {featuredItems.slice(0, 3).map((item, index) => (
                     <div key={item.id} className="border rounded-lg p-4 hover:shadow-md bg-card text-card-foreground transition-all hover:shadow-lg">
                       <div className="flex justify-between items-start mb-2">
                         <div>
                           <span className="text-xs px-2 py-1 rounded-full bg-primary text-primary-foreground">{item.category}</span>
                           <span className="text-xs text-muted-foreground">{item.source}</span>
                           <span className="text-xs text-muted-foreground">
                             {new Date(item.publishedAt).toLocaleTimeString('zh-CN', {
                               hour: 'numeric',
                               minute: 'numeric',
                               second: 'numeric',
                             })}
                           </span>
                         </div>
                       </div>
                       <h3 className="text-lg font-semibold mb-2">
                         <Link
                           href={`/news/${item.id}`}
                           className="text-primary transition-colors line-clamp-1 group-hover:text-primary"
                         >
                           {item.title}
                         </Link>
                       </h3>
                       <p className="text-sm text-muted-foreground line-clamp-2">
                         {item.description}
                       </p>
                     </div>
                   ))}
                  </div>
               </div>
           </div>
         </section>

         {/* Settings Section */}
         <section className="mb-8">
           <NotificationManager showTestButton={true} showDetails={false} />
         </section>
       </main>
    </div>
  );
}
