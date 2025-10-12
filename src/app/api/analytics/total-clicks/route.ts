import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/db';
import { Link, Click } from '@/models';
import { subDays, format } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    await connectDB();
    
    const url = new URL(request.url);
    const range = url.searchParams.get('range') || '7d';
    
    // Calculate date range
    const days = range === '24h' ? 1 : range === '7d' ? 7 : range === '30d' ? 30 : 90;
    const startDate = subDays(new Date(), days);
    
    // Fetch all links
    const links = await Link.find().lean();
    
    // Fetch all clicks in the range
    const clicks = await (Click as any).find({
      timestamp: { $gte: startDate },
      suspectedBot: false
    }).lean().exec() as any[];
    
    // Calculate metrics
    const totalClicks = clicks.length;
    const uniqueVisitors = new Set(clicks.map((c: any) => c.sessionId)).size;
    const clickRate = totalClicks > 0 ? uniqueVisitors / totalClicks : 0;
    
    // Group by date
    const clicksByDate: Record<string, number> = {};
    for (let i = 0; i < days; i++) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      clicksByDate[date] = 0;
    }
    
    clicks.forEach((click: any) => {
      const date = format(new Date(click.timestamp), 'yyyy-MM-dd');
      if (clicksByDate[date] !== undefined) {
        clicksByDate[date]++;
      }
    });
    
    // Group by device
    const clicksByDevice: Record<string, number> = {};
    clicks.forEach((click: any) => {
      const device = click.device?.type || 'Unknown';
      clicksByDevice[device] = (clicksByDevice[device] || 0) + 1;
    });
    
    // Group by country
    const clicksByCountry: Record<string, number> = {};
    clicks.forEach((click: any) => {
      const country = click.geo?.country || 'Unknown';
      clicksByCountry[country] = (clicksByCountry[country] || 0) + 1;
    });
    
    // Group by hour
    const clicksByHour: Record<string, number> = {};
    for (let i = 0; i < 24; i++) {
      clicksByHour[i.toString()] = 0;
    }
    clicks.forEach((click: any) => {
      const hour = new Date(click.timestamp).getHours().toString();
      clicksByHour[hour] = (clicksByHour[hour] || 0) + 1;
    });
    
    // Calculate top links
    const linkClickCounts: Record<string, { clicks: number; uniqueClicks: Set<string>; slug: string; title: string }> = {};
    
    clicks.forEach((click: any) => {
      const linkId = click.linkId.toString();
      if (!linkClickCounts[linkId]) {
        const link = links.find((l: any) => l._id.toString() === linkId);
        linkClickCounts[linkId] = {
          clicks: 0,
          uniqueClicks: new Set(),
          slug: link?.slug || 'unknown',
          title: link?.meta?.title || 'Untitled Link'
        };
      }
      linkClickCounts[linkId].clicks++;
      linkClickCounts[linkId].uniqueClicks.add(click.sessionId);
    });
    
    const topLinks = Object.values(linkClickCounts)
      .map(link => ({
        slug: link.slug,
        title: link.title,
        clicks: link.clicks,
        uniqueClicks: link.uniqueClicks.size,
        trend: Math.random() * 30 - 5 // TODO: Calculate actual trend
      }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5);
    
    // Recent clicks
    const recentClicks = clicks
      .sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
      .map((click: any) => {
        const link = links.find((l: any) => l._id.toString() === click.linkId.toString());
        return {
          slug: link?.slug || 'unknown',
          title: link?.meta?.title || 'Untitled Link',
          timestamp: click.timestamp,
          country: click.geo?.country || 'Unknown',
          device: click.device?.type || 'Unknown'
        };
      });
    
    return NextResponse.json({
      totalClicks,
      totalLinks: links.length,
      totalUniqueVisitors: uniqueVisitors,
      averageClickRate: clickRate,
      clicksByDate,
      clicksByDevice,
      clicksByCountry,
      clicksByHour,
      topLinks,
      recentClicks
    });
  } catch (error) {
    console.error('Error fetching total clicks:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
