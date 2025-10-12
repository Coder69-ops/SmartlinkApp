// src/app/api/analytics/[slug]/route.ts
import { NextResponse } from 'next/server';
import { getAnalytics } from '@/lib/analytics';
import { getLinkBySlug } from '@/lib/link';

export async function GET(
  req: Request, 
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const url = new URL(req.url);
    const range = url.searchParams.get('range') || '7d';
    
    // Get link to get the ID
    const { slug } = await params;
    const link = await getLinkBySlug(slug);
    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }
    
    const analytics = await getAnalytics(link._id.toString(), range);
    
    return NextResponse.json({
      analytics,
      link: {
        slug: link.slug,
        target: link.target,
        title: link.meta?.title,
        createdAt: link.createdAt
      }
    });
  } catch (error) {
    console.error('Error fetching analytics:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}