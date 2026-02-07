import { Star, StarOff } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import type { NewsItem } from '@/lib/types';
import { formatDate, truncateText } from '@/lib/utils';

interface NewsCardProps {
  news: NewsItem;
  /** 搜索高亮的匹配项 */
  highlightMatches?: Array<{ indices: readonly [number, number][]; key: string; value: string }>;
  /** 是否已收藏 */
  isFavorited?: boolean;
  /** 收藏/取消收藏回调 */
  onToggleFavorite?: (id: string) => void;
}

export function NewsCard({ news, highlightMatches, isFavorited, onToggleFavorite }: NewsCardProps) {
   // 渲染带高亮的文本
  const renderHighlightedText = (text: string) => {
    if (!highlightMatches || highlightMatches.length === 0) {
      return text;
    }

    let highlightedText = text;

    // 获取所有匹配位置
    const allIndices = highlightMatches.flatMap((match) =>
      match.indices.map(([start, end]) => ({ start, end }))
    );

    // 按位置排序
    allIndices.sort((a, b) => a.start - b.start);

    // 从后往前替换，避免索引偏移
    for (let i = allIndices.length - 1; i >= 0; i--) {
      const { start, end } = allIndices[i];
      if (start >= 0 && end <= text.length) {
        const matchedText = text.substring(start, end);
        highlightedText =
          highlightedText.substring(0, start) +
          `<mark class="bg-yellow-200 dark:bg-yellow-600 px-0.5 rounded">${matchedText}</mark>` +
          highlightedText.substring(end);
      }
    }

    return highlightedText;
  };

  return (
    <Link
      href={`/news/${news.id}`}
      className="block group"
    >
      <article className="border rounded-lg overflow-hidden bg-card text-card-foreground transition-all duration-300 hover:shadow-xl hover:-translate-y-1 h-full flex flex-col">
        {/* Image */}
        {news.imageUrl && (
          <div className="relative h-48 w-full bg-muted">
            <Image
              src={news.imageUrl}
              alt={news.title}
              fill
              className="object-cover transition-transform group-hover:scale-105"
            />
          </div>
        )}

        {/* Content */}
        <div className="p-4 flex-1 flex flex-col">
          {/* Category Badge */}
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs px-2 py-1 rounded-full bg-primary text-primary-foreground">
              {news.category}
            </span>
            <span className="text-xs text-muted-foreground">{news.source}</span>
          </div>

          {/* Title */}
          <h3
            className="font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors"
            dangerouslySetInnerHTML={{
              __html: renderHighlightedText(news.title),
            }}
          />

          {/* Description */}
          <p
            className="text-sm text-muted-foreground line-clamp-3 mb-4 flex-1"
            dangerouslySetInnerHTML={{
              __html: truncateText(
                renderHighlightedText(news.description),
                120
              ),
            }}
          />

          {/* Footer */}
          <div className="flex items-center justify-between text-xs text-muted-foreground pt-4 border-t">
            <time>{formatDate(news.publishedAt)}</time>
            <div className="flex items-center gap-2">
              {news.author && <span>{news.author}</span>}
              {/* 收藏按钮 */}
              <button
                type="button"
                onClick={() => onToggleFavorite?.(news.id)}
                className="p-1 hover:bg-muted rounded transition-colors"
                title={isFavorited ? "取消收藏" : "添加到收藏"}
              >
                {isFavorited ? (
                  <Star className="h-4 w-4 fill-yellow-500 dark:fill-yellow-400" />
                ) : (
                  <StarOff className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
