// src/lib/analytics.ts
import dbConnect from '@/lib/db';
import { Click, Link, type IClick } from '@/models';
import { hashIP, hashUserAgent, type LinkContext } from './link';
import { nanoid } from 'nanoid';

export interface ClickData {
  linkId: string;
  ctx: LinkContext;
  result: 'redirect' | 'miniPage' | 'blocked' | 'mini';
  latencyMs?: number;
}

export interface AnalyticsData {
  totalClicks: number;
  uniqueClicks: number;
  clicksByCountry: { [country: string]: number };
  clicksByDevice: { [device: string]: number };
  clicksByHour: { [hour: string]: number };
  clicksByDate: { [date: string]: number };
  conversionRate?: number;
  averageLatency?: number;
  clickRate?: number;
  topReferrers: { [referrer: string]: number };
}

// Record a click asynchronously
export async function recordClickAsync(clickData: ClickData): Promise<void> {
  try {
    await dbConnect();
    
    const { linkId, ctx, result, latencyMs } = clickData;
    
    // Create session ID if not provided
    const sessionId = ctx.sessionId || nanoid(16);
    
    // Detect bot behavior
    const suspectedBot = detectBot(ctx.ua || '', ctx.ref);
    
    // Hash sensitive data
    const ipHash = hashIP(getClientIP() || 'unknown');
    const uaHash = hashUserAgent(ctx.ua || '');
    
    // Parse UTM parameters from referrer
    const campaign = parseUTMParameters(ctx.ref);
    
    const clickRecord: Partial<IClick> = {
      linkId: linkId as any,
      timestamp: new Date(),
      ipHash,
      userAgentHash: uaHash,
      geo: {
        country: ctx.country || 'Unknown',
        city: undefined, // Could be enhanced with more detailed geo data
      },
      device: {
        type: (ctx.device as any) || 'desktop',
        os: parseOS(ctx.ua || ''),
        browser: parseBrowser(ctx.ua || ''),
      },
      referrer: ctx.ref,
      campaign,
      result,
      latencyMs,
      suspectedBot,
      sessionId,
    };
    
    // Save click record
    const click = new Click(clickRecord);
    await click.save();
    
    // Update link click count - ensure linkId is valid
    if (linkId && linkId !== 'not-found') {
      try {
        const mongoose = require('mongoose');
        const objectId = mongoose.Types.ObjectId.isValid(linkId) 
          ? new mongoose.Types.ObjectId(linkId)
          : linkId;
        
        await Link.findByIdAndUpdate(
          objectId,
          { $inc: { clickCount: 1 } },
          { new: false }
        );
      } catch (updateError) {
        // Try alternative update method
        try {
          await Link.updateOne(
            { _id: linkId },
            { $inc: { clickCount: 1 } }
          );
        } catch {
          console.error('Failed to update click count for link:', linkId);
        }
      }
    }
    
  } catch (error) {
    console.error('Error recording click:', error);
    // Don't throw error to avoid breaking the redirect flow
  }
}

// Get analytics data for a link
export async function getAnalytics(linkId: string, range: string = '7d'): Promise<AnalyticsData> {
  await dbConnect();
  
  const days = parseDateRange(range);
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const [clicks, link] = await Promise.all([
    (Click as any).find({
      linkId,
      timestamp: { $gte: startDate },
      suspectedBot: false // Exclude bot traffic by default
    }).lean().exec() as Promise<any[]>,
    Link.findById(linkId)
  ]);
  
  if (!link) {
    throw new Error('Link not found');
  }
  
  // Calculate metrics
  const totalClicks = clicks.length;
  const uniqueClicks = new Set(clicks.map((c: any) => c.sessionId)).size;
  
  const clicksByCountry: { [country: string]: number } = {};
  const clicksByDevice: { [device: string]: number } = {};
  const clicksByHour: { [hour: string]: number } = {};
  const clicksByDate: { [date: string]: number } = {};
  const topReferrers: { [referrer: string]: number } = {};
  
  let totalLatency = 0;
  let latencyCount = 0;
  
  clicks.forEach((click: any) => {
    // Country distribution
    const country = click.geo.country;
    clicksByCountry[country] = (clicksByCountry[country] || 0) + 1;
    
    // Device distribution
    const device = click.device.type;
    clicksByDevice[device] = (clicksByDevice[device] || 0) + 1;
    
    // Hour distribution
    const hour = click.timestamp.getUTCHours().toString();
    clicksByHour[hour] = (clicksByHour[hour] || 0) + 1;
    
    // Date distribution
    const date = click.timestamp.toISOString().split('T')[0];
    clicksByDate[date] = (clicksByDate[date] || 0) + 1;
    
    // Referrer distribution
    if (click.referrer) {
      try {
        const domain = new URL(click.referrer).hostname;
        topReferrers[domain] = (topReferrers[domain] || 0) + 1;
      } catch {
        topReferrers['Direct'] = (topReferrers['Direct'] || 0) + 1;
      }
    } else {
      topReferrers['Direct'] = (topReferrers['Direct'] || 0) + 1;
    }
    
    // Latency calculation
    if (click.latencyMs) {
      totalLatency += click.latencyMs;
      latencyCount++;
    }
  });
  
  return {
    totalClicks,
    uniqueClicks,
    clicksByCountry,
    clicksByDevice,
    clicksByHour,
    clicksByDate,
    averageLatency: latencyCount > 0 ? Math.round(totalLatency / latencyCount) : undefined,
    clickRate: uniqueClicks / totalClicks || 0,
    topReferrers
  };
}

// Helper functions
function detectBot(userAgent: string, referrer?: string): boolean {
  const botPatterns = [
    /bot/i, /crawl/i, /spider/i, /scan/i,
    /googlebot/i, /bingbot/i, /slurp/i,
    /facebookexternalhit/i, /twitterbot/i,
    /whatsapp/i, /telegram/i,
    /headless/i, /phantom/i, /selenium/i
  ];
  
  return botPatterns.some(pattern => pattern.test(userAgent));
}

function parseUTMParameters(referrer?: string): any {
  if (!referrer) return undefined;
  
  try {
    const url = new URL(referrer);
    const params = url.searchParams;
    
    const utm = {
      utm_source: params.get('utm_source'),
      utm_medium: params.get('utm_medium'),
      utm_campaign: params.get('utm_campaign'),
      utm_term: params.get('utm_term'),
      utm_content: params.get('utm_content'),
    };
    
    // Only return if at least one UTM parameter exists
    if (Object.values(utm).some(v => v !== null)) {
      return utm;
    }
  } catch (error) {
    // Invalid URL, ignore
  }
  
  return undefined;
}

function parseOS(userAgent: string): string | undefined {
  if (/Windows NT/.test(userAgent)) return 'Windows';
  if (/Mac OS X/.test(userAgent)) return 'macOS';
  if (/Linux/.test(userAgent)) return 'Linux';
  if (/Android/.test(userAgent)) return 'Android';
  if (/iPhone|iPad/.test(userAgent)) return 'iOS';
  return undefined;
}

function parseBrowser(userAgent: string): string | undefined {
  if (/Chrome/.test(userAgent)) return 'Chrome';
  if (/Firefox/.test(userAgent)) return 'Firefox';
  if (/Safari/.test(userAgent) && !/Chrome/.test(userAgent)) return 'Safari';
  if (/Edge/.test(userAgent)) return 'Edge';
  return undefined;
}

function parseDateRange(range: string): number {
  switch (range) {
    case '24h': return 1;
    case '7d': return 7;
    case '30d': return 30;
    case '90d': return 90;
    case '1y': return 365;
    default: return 7;
  }
}

function getClientIP(): string | undefined {
  // This would be populated by middleware in a real deployment
  // For now, return undefined and handle in the calling context
  return undefined;
}

// Rate limiting functionality
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

export async function checkRateLimit(
  key: string, 
  limit: number, 
  windowMs: number
): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const now = Date.now();
  const record = rateLimitStore.get(key);
  
  if (!record || record.resetTime <= now) {
    // New window
    const resetTime = now + windowMs;
    rateLimitStore.set(key, { count: 1, resetTime });
    return { allowed: true, remaining: limit - 1, resetTime };
  }
  
  if (record.count >= limit) {
    return { allowed: false, remaining: 0, resetTime: record.resetTime };
  }
  
  record.count++;
  rateLimitStore.set(key, record);
  return { allowed: true, remaining: limit - record.count, resetTime: record.resetTime };
}

// Clean up old rate limit records periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, record] of rateLimitStore.entries()) {
    if (record.resetTime <= now) {
      rateLimitStore.delete(key);
    }
  }
}, 60000); // Clean up every minute
