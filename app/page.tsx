import { fetchNews } from '@/lib/api';
import HomePageClient from '@/components/HomePageClient';

export const dynamic = 'force-dynamic';

export default async function Home() {
  // 获取所有新闻
  const { items: allNews } = await fetchNews({
    page: 1,
    pageSize: 12,
  });

  const featuredItems = allNews.filter(item => item.isFeatured || item.id.startsWith('news-1'));

  return (
    <HomePageClient
      featuredItems={featuredItems}
      allNews={allNews}
    />
  );
}
