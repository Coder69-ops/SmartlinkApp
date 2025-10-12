// Mock storage implementation with full analytics support
import type { ILink } from '@/models/Link';
import mongoose from 'mongoose';
import { nanoid } from 'nanoid';

// Mock version of ILink without Mongoose methods
// Mock version of ILink for local storage
type MockLink = {
  _id: string;
  slug: string;
  targetType: 'url' | 'file' | 'text' | 'event' | 'video' | 'social' | 'product' | 'poll' | 'form';
  target: string;
  meta?: {
    title?: string;
    image?: string;
    desc?: string;
    type?: string;
    provider?: string;
    author?: string;
    duration?: string;
    price?: string;
    currency?: string;
  };
  qr?: {
    svgUrl?: string;
    pngUrl?: string;
  };
  status: 'active' | 'expired' | 'mutating';
  rules?: {
    expiryAt?: string;
    clickCap?: number;
    timeWindows?: Array<{
      start: string;
      end: string;
      days?: number[];
    }>;
    deviceRules?: {
      mobileTarget?: string;
      desktopTarget?: string;
    };
    geoRules?: Array<{
      country: string;
      target?: string;
      message?: string;
    }>;
  };
  expansions?: Record<string, {
    enabled: boolean;
    config?: any;
  }>;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
};

const STORAGE_KEY = 'universallink_mock_data';

interface MockData {
  links: MockLink[];
  clicks: Array<{
    linkId: string;
    timestamp: string;
    device?: string;
    country?: string;
    referrer?: string;
  }>;
  feedback: Array<{
    linkId: string;
    timestamp: string;
    rating: 'helpful' | 'not-helpful';
    comment?: string;
  }>;
}

class MockStorage {
  private data: MockData;

  constructor() {
    this.data = this.loadData();
  }

  private loadData(): MockData {
    if (typeof window === 'undefined') {
      return { links: [], clicks: [], feedback: [] };
    }

    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) {
        return { links: [], clicks: [], feedback: [] };
      }
      
      // Try to parse old format and migrate
      try {
        const oldLinks = JSON.parse(stored);
        if (Array.isArray(oldLinks)) {
          return {
            links: oldLinks.map(l => ({
              ...l,
              _id: l._id || nanoid(),
              createdAt: l.createdAt || new Date().toISOString(),
              updatedAt: l.createdAt || new Date().toISOString()
            })),
            clicks: [],
            feedback: []
          };
        }
      } catch {}
      
      // Parse new format
      return JSON.parse(stored);
    } catch (error) {
      console.warn('Failed to load mock data:', error);
      return { links: [], clicks: [], feedback: [] };
    }
  }

  private saveData(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    } catch (error) {
      console.error('Failed to save mock data:', error);
    }
  }

  // Link operations
  async createLink(linkData: Partial<ILink>): Promise<MockLink> {
    const now = new Date().toISOString();
    const link: MockLink = {
      _id: nanoid(),
      slug: linkData.slug || nanoid(7),
      targetType: (linkData.targetType as any) || 'url',
      target: linkData.target || '',
      meta: linkData.meta || {},
      qr: linkData.qr || {},
      status: linkData.status || 'active',
      rules: linkData.rules ? {
        ...linkData.rules,
        expiryAt: linkData.rules.expiryAt?.toISOString()
      } : {},
      expansions: linkData.expansions || {},
      clickCount: 0,
      createdAt: now,
      updatedAt: now
    };

    this.data.links.unshift(link);
    this.saveData();
    return link;
  }

  async getLink(slug: string): Promise<MockLink | null> {
    return this.data.links.find(l => l.slug === slug && l.status === 'active') || null;
  }

  async updateLink(slug: string, updates: Partial<MockLink>): Promise<MockLink | null> {
    const index = this.data.links.findIndex(l => l.slug === slug);
    if (index === -1) return null;

    const link = this.data.links[index];
    this.data.links[index] = {
      ...link,
      ...updates,
      updatedAt: new Date().toISOString()
    } as MockLink;
    this.saveData();
    return this.data.links[index];
  }

  async deleteLink(slug: string): Promise<boolean> {
    const index = this.data.links.findIndex(l => l.slug === slug);
    if (index === -1) return false;

    this.data.links.splice(index, 1);
    this.saveData();
    return true;
  }

  async listLinks(options: { limit?: number; offset?: number; sort?: string } = {}): Promise<{
    links: MockLink[];
    total: number;
  }> {
    const { limit = 10, offset = 0 } = options;
    const sorted = [...this.data.links].sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return {
      links: sorted.slice(offset, offset + limit),
      total: this.data.links.length
    };
  }

  // Click tracking
  async recordClick(linkId: string, context: {
    device?: string;
    country?: string;
    referrer?: string;
  }): Promise<void> {
    const link = this.data.links.find(l => l._id === linkId);
    if (!link) return;

    link.clickCount = (link.clickCount || 0) + 1;
    
    this.data.clicks.push({
      linkId,
      timestamp: new Date().toISOString(),
      ...context
    });
    
    this.saveData();
  }

  // Feedback handling
  async recordFeedback(linkId: string, feedback: {
    rating: 'helpful' | 'not-helpful';
    comment?: string;
  }): Promise<void> {
    this.data.feedback.push({
      linkId,
      timestamp: new Date().toISOString(),
      ...feedback
    });
    this.saveData();
  }

  // Analytics
  async getLinkStats(slug: string): Promise<{
    clicks: number;
    uniqueDevices: number;
    countries: { [key: string]: number };
    feedback: {
      helpful: number;
      notHelpful: number;
      comments: string[];
    };
  }> {
    const link = this.data.links.find(l => l.slug === slug);
    if (!link) throw new Error('Link not found');

    const clicks = this.data.clicks.filter(c => c.linkId === link._id);
    const feedback = this.data.feedback.filter(f => f.linkId === link._id);
    
    const uniqueDevices = new Set(clicks.map(c => c.device)).size;
    const countries = clicks.reduce((acc, c) => {
      if (c.country) {
        acc[c.country] = (acc[c.country] || 0) + 1;
      }
      return acc;
    }, {} as { [key: string]: number });

    return {
      clicks: clicks.length,
      uniqueDevices,
      countries,
      feedback: {
        helpful: feedback.filter(f => f.rating === 'helpful').length,
        notHelpful: feedback.filter(f => f.rating === 'not-helpful').length,
        comments: feedback.filter(f => f.comment).map(f => f.comment!),
      }
    };
  }

  // For development/testing
  clearAll(): void {
    this.data = { links: [], clicks: [], feedback: [] };
    this.saveData();
  }
}

export const mockStorage = new MockStorage();

// Export for testing
export type { MockData };