'use client';

import { useHistory } from '@/hooks/useHistory';
import { NewsCard } from '@/components/NewsCard';
import { Trash2, Clock } from 'lucide-react';
import Link from 'next/link';

export default function HistoryPage() {
  const { history, clearHistory, removeFromHistory } = useHistory();

  const handleClearAll = () => {
    if (window.confirm('确定要清空所有历史记录吗？')) {
      clearHistory();
    }
  };

  const handleRemove = (id: string) => {
    removeFromHistory(id);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b sticky top-0 bg-background/95 backdrop-blur z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold">浏览历史</h1>
              <nav className="flex items-center gap-4 text-sm mt-1">
                <Link href="/" className="hover:text-primary transition-colors">
                  首页
                </Link>
                <Link href="/favorites" className="hover:text-primary transition-colors">
                  收藏
                </Link>
                <Link
                  href="/history"
                  className="hover:text-primary transition-colors text-primary font-semibold"
                >
                  历史
                </Link>
              </nav>
            </div>
            {history.length > 0 && (
              <button
                onClick={handleClearAll}
                className="flex items-center gap-2 text-sm text-destructive hover:text-destructive/80 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
                清空历史
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {history.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-xl font-semibold mb-2">暂无浏览历史</h2>
            <p className="text-muted-foreground mb-6">
              您还没有浏览过任何新闻
            </p>
            <Link
              href="/"
              className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
            >
              去浏览新闻
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <p className="text-sm text-muted-foreground">
                共 {history.length} 条浏览记录
              </p>
            </div>

            <div className="space-y-4">
              {history.map((item) => (
                <div
                  key={item.id}
                  className="group relative border rounded-lg p-6 bg-card text-card-foreground hover:shadow-md transition-all"
                >
                  <button
                    onClick={() => handleRemove(item.id)}
                    className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="删除记录"
                  >
                    <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                  </button>

                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xs px-2 py-1 rounded-full bg-primary text-primary-foreground">
                      {item.category}
                    </span>
                    <span className="text-xs text-muted-foreground">{item.source}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.viewedAt).toLocaleString('zh-CN')}
                    </span>
                  </div>

                  <h3 className="font-semibold text-lg mb-2">
                    <Link
                      href={`/news/${item.id}`}
                      className="hover:text-primary transition-colors"
                    >
                      {item.title}
                    </Link>
                  </h3>

                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                    {item.description}
                  </p>

                  <div className="text-xs text-muted-foreground">
                    发布于 {new Date(item.publishedAt).toLocaleString('zh-CN')}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
