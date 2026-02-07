import { fetchNewsById } from '@/lib/api';
import { formatDate, estimateReadingTime } from '@/lib/utils';
import Link from 'next/link';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { NewsDetailClient } from '@/components/NewsDetailClient';

export const dynamic = 'force-dynamic';

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const news = await fetchNewsById(id);

  if (!news) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b">
          <div className="container mx-auto px-4 py-4">
            <Link href="/" className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              返回首页
            </Link>
          </div>
        </header>
        <main className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">新闻不存在</h1>
            <p className="text-muted-foreground">
              该新闻可能已被删除或不可访问
            </p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Track history */}
      <NewsDetailClient news={news} />

      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/news"
            className="text-sm text-muted-foreground hover:text-foreground flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            返回新闻列表
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <article className="max-w-3xl mx-auto">
          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xs px-2 py-1 rounded-full bg-primary text-primary-foreground">
              {news.category}
            </span>
            <span className="text-sm text-muted-foreground">{news.source}</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold mb-6">{news.title}</h1>

          {/* Meta Info */}
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8 pb-8 border-b">
            <time>{formatDate(news.publishedAt)}</time>
            {news.author && <span>{news.author}</span>}
            {news.content && <span>{estimateReadingTime(news.content)}阅读</span>}
          </div>

          {/* Cover Image */}
          {news.imageUrl && (
            <div className="relative h-64 md:h-96 w-full mb-8 rounded-lg overflow-hidden">
              <Image
                src={news.imageUrl}
                alt={news.title}
                fill
                className="object-cover"
              />
            </div>
          )}

          {/* Description */}
          <p className="text-lg text-muted-foreground mb-8 leading-relaxed">
            {news.description}
          </p>

          {/* Content */}
          {news.content && (
            <div className="prose prose-slate max-w-none mb-8">
              <div className="whitespace-pre-wrap">{news.content}</div>
            </div>
          )}

          {/* External Link */}
          <div className="border-t pt-8">
            <a
              href={news.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-primary hover:underline"
            >
              阅读原文
              <ExternalLink className="h-4 w-4" />
            </a>
          </div>

          {/* Related News Placeholder */}
          <section className="mt-12 pt-8 border-t">
            <h2 className="text-xl font-bold mb-6">相关新闻</h2>
            <div className="grid gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map(i => (
                <div
                  key={i}
                  className="border rounded-lg p-4 bg-card text-card-foreground hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold mb-2 line-clamp-2">
                    相关新闻标题占位符
                  </h3>
                  <p className="text-sm text-muted-foreground line-clamp-2">
                    相关新闻摘要占位符...
                  </p>
                </div>
              ))}
            </div>
          </section>
        </article>
      </main>
    </div>
  );
}
