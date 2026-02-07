import { NextRequest, NextResponse } from 'next/server';
import { fetchNews } from '@/lib/api';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;

    // Parse query parameters
    const category = searchParams.get('category') as any || 'all';
    const query = searchParams.get('query') || undefined;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const source = searchParams.get('source') as any || undefined;

    console.log(`[API] Fetching news: category=${category}, query=${query}, page=${page}, pageSize=${pageSize}, source=${source}`);

    // Fetch news from API layer
    const response = await fetchNews({
      category,
      query,
      page,
      pageSize,
      source,
    });

    console.log(`[API] Returning ${response.items.length} items, total=${response.total}`);

    return NextResponse.json(response);
  } catch (error) {
    console.error('[API] Error fetching news:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
