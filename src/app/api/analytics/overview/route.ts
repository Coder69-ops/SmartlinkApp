import { NextRequest, NextResponse } from 'next/server';
import { getAnalytics } from '@/lib/analytics';
import Link from '@/models/Link';
import connectDB from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const url = new URL(request.url);
    const range = url.searchParams.get('range') || '7d';
    
    // Get all links for the user (in a real app, filter by userId)
    const links = await Link.find().limit(50).lean();
    
    if (!links || links.length === 0) {
      return NextResponse.json({
        totalLinks: 0,
        totalClicks: 0,
        totalUniqueClicks: 0,
        averageClickRate: 0,
        topLinks: [],
        recentActivity: []
      });
    }
    
    // Aggregate analytics from all links
    let totalClicks = 0;
    let totalUniqueClicks = 0;
    const linkAnalytics = [];
    
    for (const link of links) {
      try {
        const analytics = await getAnalytics(link._id.toString(), range);
        totalClicks += analytics.totalClicks;
        totalUniqueClicks += analytics.uniqueClicks;
        
        linkAnalytics.push({
          slug: link.slug,
          target: link.target,
          title: link.meta?.title || 'Untitled',
          clicks: analytics.totalClicks,
          uniqueClicks: analytics.uniqueClicks,
          clickRate: analytics.clickRate,
          createdAt: link.createdAt
        });
      } catch (err) {
        console.error(`Error fetching analytics for link ${link.slug}:`, err);
      }
    }
    
    // Sort by clicks and get top performers
    const topLinks = linkAnalytics
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 10);
    
    return NextResponse.json({
      totalLinks: links.length,
      totalClicks,
      totalUniqueClicks,
      averageClickRate: totalClicks > 0 ? totalUniqueClicks / totalClicks : 0,
      topLinks,
      recentActivity: linkAnalytics
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 10)
    });
  } catch (error) {
    console.error('Error fetching overview analytics:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
