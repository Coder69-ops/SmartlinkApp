// src/lib/link.ts
import dbConnect from '@/lib/db';
import { Link, type ILink } from '@/models';
import { nanoid } from 'nanoid';
import QRCode from 'qrcode';
import crypto from 'crypto';

// Link context for analytics and rule evaluation
export interface LinkContext {
  device?: 'mobile' | 'desktop' | 'tablet';
  country?: string;
  hour?: number;
  ref?: string;
  ua?: string;
  sessionId?: string;
  ip?: string;
  userAgent?: string;
  isMobile?: boolean;
  now?: Date;
}

// Get link by slug
export async function getLinkBySlug(slug: string): Promise<ILink | null> {
  await dbConnect();
  const link = await Link.findOne<ILink>({ slug }).exec();
  return link;
}

// Generate unique slug
export async function generateUniqueSlug(length: number = 7): Promise<string> {
  await dbConnect();
  const slug = nanoid(length);
  return slug;
}

// Generate QR codes for a link
export async function generateQRCodes(url: string): Promise<{ svgUrl: string; pngUrl: string }> {
  try {
    const svgString = await QRCode.toString(url, {
      type: 'svg',
      width: 200,
      margin: 1,
      color: { dark: '#000000', light: '#FFFFFF' }
    });
    
    const pngDataUrl = await QRCode.toDataURL(url, {
      width: 200,
      margin: 1,
      color: { dark: '#000000FF', light: '#FFFFFFFF' }
    });
    
    return {
      svgUrl: `data:image/svg+xml;base64,${Buffer.from(svgString).toString('base64')}`,
      pngUrl: pngDataUrl
    };
  } catch (error) {
    console.error('Error generating QR codes:', error);
    throw new Error('Failed to generate QR codes');
  }
}

// Hash sensitive data for analytics
export function hashIP(ip: string): string {
  return crypto.createHash('sha256').update(ip).digest('hex');
}

export function hashUserAgent(ua: string): string {
  return crypto.createHash('sha256').update(ua).digest('hex');
}

// Evaluate link rules and return decision
export function evaluateRules(link: ILink, ctx: LinkContext): { 
  blocked: boolean; 
  target?: string; 
  message?: string;
  reason?: string;
  redirect?: string;
} {
  const now = ctx.now || new Date();
  
  // Check if link is expired
  if (link.status === 'expired' || (link.rules?.expiryAt && new Date(link.rules.expiryAt) < now)) {
    return { blocked: true, message: 'This link has expired', reason: 'expired' };
  }

  // Check click cap
  if (link.rules?.clickCap && link.clickCount >= link.rules.clickCap) {
    return { blocked: true, message: 'This link has reached its maximum click limit' };
  }

  // Check time windows
  if (link.rules?.timeWindows && link.rules.timeWindows.length > 0) {
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    const currentTime = `${currentHour.toString().padStart(2, '0')}:${currentMinute.toString().padStart(2, '0')}`;
    const currentDay = now.getDay();

    const isInWindow = link.rules.timeWindows.some(window => {
      // Check if current day is allowed
      if (window.days && !window.days.includes(currentDay)) {
        return false;
      }

      // Check if current time is within window
      return currentTime >= window.start && currentTime <= window.end;
    });

    if (!isInWindow) {
      return { blocked: true, message: 'This link is not available at this time' };
    }
  }

  // Check device rules
  if (link.rules?.deviceRules) {
    const { mobileTarget, desktopTarget } = link.rules.deviceRules;
    const isMobile = ctx.isMobile ?? false;

    if (isMobile && mobileTarget) {
      return { blocked: false, redirect: mobileTarget };
    } else if (!isMobile && desktopTarget) {
      return { blocked: false, redirect: desktopTarget };
    }
  }

  // Check geo rules
  if (link.rules?.geoRules && ctx.country) {
    const geoRule = link.rules.geoRules.find(rule => rule.country === ctx.country);
    if (geoRule) {
      if (geoRule.target) {
        return { blocked: false, redirect: geoRule.target };
      }
      if (geoRule.message) {
        return { blocked: true, message: geoRule.message };
      }
    }
  }

  return { blocked: false, target: link.target };
}

// Process expansions
export function applyExpansions(link: ILink): { contentType: string; content: any } {
  if (!link.expansions || Object.keys(link.expansions).length === 0) {
    return { contentType: 'redirect', content: link.target };
  }

  const enabledExpansions = Object.entries(link.expansions)
    .filter(([_, config]) => config.enabled)
    .map(([key, config]) => ({ key, config: config.config || {} }));

  if (enabledExpansions.length === 0) {
    return { contentType: 'redirect', content: link.target };
  }

  // We know there's at least one item because of the length check
  const firstExpansion = enabledExpansions[0] as { key: string; config: any };

  return {
    contentType: firstExpansion.key,
    content: {
      target: link.target,
      config: firstExpansion.config
    }
  };
}

export function detectContentType(url: string, metadata: any = {}): {
  type: 'url' | 'event' | 'job' | 'menu' | 'article' | 'video' | 'social' | 'product' | 'poll' | 'form';
  suggestedExpansions: string[];
  confidence: number;
} {
  const urlLower = url.toLowerCase();
  const title = (metadata.title || '').toLowerCase();
  const description = (metadata.description || '').toLowerCase();
  const combined = `${title} ${description}`;
  
  // Event detection
  if (
    metadata.type === 'event' ||
    /\b(event|meetup|conference|workshop|seminar|webinar|gathering)\b/.test(combined) ||
    /\b(tickets?|register|rsvp|attend)\b/.test(combined) ||
    urlLower.includes('eventbrite') ||
    urlLower.includes('meetup.com')
  ) {
    return {
      type: 'event',
      suggestedExpansions: ['event-rsvp', 'feedback-gate'],
      confidence: 0.9
    };
  }
  
  // Job detection
  if (
    /\b(job|career|position|hiring|employment|vacancy)\b/.test(combined) ||
    /\b(apply|cv|resume|interview)\b/.test(combined) ||
    urlLower.includes('linkedin.com/jobs') ||
    urlLower.includes('indeed.com')
  ) {
    return {
      type: 'job',
      suggestedExpansions: ['feedback-gate', 'file'],
      confidence: 0.85
    };
  }
  
  // Video detection
  if (
    urlLower.includes('youtube.com') ||
    urlLower.includes('youtu.be') ||
    urlLower.includes('vimeo.com') ||
    urlLower.includes('twitch.tv') ||
    /\b(video|watch|stream)\b/.test(combined)
  ) {
    return {
      type: 'video',
      suggestedExpansions: ['feedback-gate', 'poll'],
      confidence: 0.95
    };
  }
  
  // Product/E-commerce detection
  if (
    /\b(shop|store|buy|price|cart|checkout|product)\b/.test(combined) ||
    urlLower.includes('amazon.com') ||
    urlLower.includes('ebay.com') ||
    urlLower.includes('shopify')
  ) {
    return {
      type: 'product',
      suggestedExpansions: ['affiliate-consent', 'feedback-gate'],
      confidence: 0.8
    };
  }
  
  // Social media detection
  if (
    urlLower.includes('facebook.com') ||
    urlLower.includes('twitter.com') ||
    urlLower.includes('x.com') ||
    urlLower.includes('instagram.com') ||
    urlLower.includes('linkedin.com/in') ||
    urlLower.includes('tiktok.com')
  ) {
    return {
      type: 'social',
      suggestedExpansions: ['poll', 'feedback-gate'],
      confidence: 0.9
    };
  }
  
  // Article/Blog detection
  if (
    /\b(article|blog|post|news|read|story)\b/.test(combined) ||
    urlLower.includes('medium.com') ||
    urlLower.includes('/blog/') ||
    urlLower.includes('/article/')
  ) {
    return {
      type: 'article',
      suggestedExpansions: ['feedback-gate', 'poll'],
      confidence: 0.75
    };
  }
  
  // Form detection
  if (
    /\b(form|survey|questionnaire|feedback|contact)\b/.test(combined) ||
    urlLower.includes('forms.google.com') ||
    urlLower.includes('typeform.com')
  ) {
    return {
      type: 'form',
      suggestedExpansions: ['feedback-gate'],
      confidence: 0.8
    };
  }
  
  // Default to generic URL
  return {
    type: 'url',
    suggestedExpansions: ['feedback-gate', 'mini-page'],
    confidence: 0.5
  };
}