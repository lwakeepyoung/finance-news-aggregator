import { NextRequest, NextResponse } from 'next/server';
import { fetchNewsById } from '@/lib/api';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    console.log(`[API] Fetching news details for id: ${id}`);

    // Fetch news details from API layer
    const newsItem = await fetchNewsById(id);

    if (!newsItem) {
      console.log(`[API] News item not found for id: ${id}`);
      return NextResponse.json(
        { error: 'News item not found' },
        { status: 404 }
      );
    }

    console.log(`[API] Returning news item: ${newsItem.title}`);

    return NextResponse.json(newsItem);
  } catch (error) {
    console.error('[API] Error fetching news details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch news details', message: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}
