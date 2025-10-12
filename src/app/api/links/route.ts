
// src/app/api/links/route.ts
import { NextResponse } from 'next/server';
import { validateRequest } from '@/middleware/validateRequest';
import dbConnect from '@/lib/db';
import { Link } from '@/models';
import { 
  generateUniqueSlug, 
  generateQRCodes
} from '@/lib/link';
import { buildShortUrl, getBaseUrlFromHeaders } from '@/lib/urls';

// Mock function for development when database is unavailable
async function handleMockLinkCreation(req: Request) {
  try {
    const { target } = await req.json();
    
    if (!target) {
      return NextResponse.json({ error: 'Target URL is required' }, { status: 400 });
    }

    // Validate URL format
    try {
      new URL(target);
    } catch {
      return NextResponse.json({ error: 'Invalid URL format' }, { status: 400 });
    }

    // Generate a simple mock slug
    const mockSlug = Math.random().toString(36).substring(2, 8);
  const shortUrl = buildShortUrl(mockSlug, req.headers as any);

    // Try to scrape basic metadata
    let title = 'Smart Link';
    let description = 'Created with Universal Link Platform';
    
    try {
      const urlObj = new URL(target);
      title = `Link to ${urlObj.hostname}`;
      description = `Smart link redirecting to ${target}`;
    } catch {
      // Use defaults
    }

    const mockLink = {
      _id: 'mock-' + mockSlug,
      target,
      slug: mockSlug,
      targetType: 'url',
      meta: {
        title,
        description,
        image: null
      },
      qr: {
        svgUrl: null,
        pngUrl: null
      },
      clickCount: 0,
      status: 'active',
      createdAt: new Date().toISOString(),
      expansions: {},
      suggestedExpansions: ['affiliate-consent', 'poll', 'feedback-gate']
    };

    return NextResponse.json({
      ...mockLink,
      shortUrl,
      suggestedExpansions: ['affiliate-consent', 'poll', 'feedback-gate'],
      detectedType: 'url'
    }, { status: 201 });
  } catch (error) {
    console.error('Error in mock link creation:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const db = await dbConnect();

    // If DB connection failed and we're in development, use the mock creator
    if (!db && process.env.NODE_ENV === 'development') {
      return await handleMockLinkCreation(req);
    }

    const body = await req.json();
    const { target, slug: requestedSlug } = body;

    if (!target) {
      return NextResponse.json({ error: 'Target URL is required' }, { status: 400 });
    }

    // Auto-fix URL format
    let processedTarget = target;
    if (!target.match(/^[a-zA-Z]+:\/\//)) {
      processedTarget = `https://${target}`;
    }

    // Normalize requested slug when provided
    let finalSlug: string | null = null;
    if (requestedSlug) {
      const normalized = (requestedSlug || '').toLowerCase().trim().replace(/[^a-z0-9-_]/g, '-').replace(/-{2,}/g, '-').slice(0, 64);
      // Check uniqueness
      // Only consider a slug taken if an active link currently owns it
      const exists = await Link.findOne({ slug: normalized, status: 'active' }).lean().exec();
      if (exists) {
        // Suggest an alternative by appending a short unique suffix
        const alt = `${normalized}-${(await generateUniqueSlug(4)).toLowerCase()}`;
        return NextResponse.json({ error: 'Slug already in use', suggestion: alt }, { status: 409 });
      }
      finalSlug = normalized;
    }

    // If no slug provided, generate one and ensure uniqueness
    if (!finalSlug) {
      let tries = 0;
      while (!finalSlug && tries < 6) {
        const candidate = await generateUniqueSlug();
        // Only consider collisions with active links
        const exists = await Link.findOne({ slug: candidate, status: 'active' }).lean().exec();
        if (!exists) finalSlug = candidate;
        tries++;
      }
      if (!finalSlug) finalSlug = await generateUniqueSlug();
    }

    // Generate QR codes and shortUrl
    const shortUrl = buildShortUrl(finalSlug, req.headers as any);
    const qrCodes = await generateQRCodes(shortUrl);

    const newLink = await Link.create({
      target: processedTarget,
      slug: finalSlug,
      targetType: 'url',
      qr: qrCodes,
      status: 'active'
    });

    // Return user-friendly response
    return NextResponse.json({
      ...newLink.toObject(),
      shortUrl
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating link:', error);
    // If it's a Mongo duplicate key error, return 409 with suggestion
    // (defensive - should be rare because we check earlier)
    // @ts-ignore
    if ((error as any)?.code === 11000) {
      const dupSlug = (error as any)?.keyValue?.slug || null;
      const suggestion = dupSlug ? `${dupSlug}-${(await generateUniqueSlug(4)).toLowerCase()}` : null;
      return NextResponse.json({ error: 'Slug conflict', suggestion }, { status: 409 });
    }
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await dbConnect();
  } catch (dbError) {
    console.error('Database connection failed, using mock mode:', dbError);
    // In development, provide mock data when DB is unavailable
    if (process.env.NODE_ENV === 'development') {
      return NextResponse.json({
        links: [
          {
            _id: 'mock-1',
            slug: 'demo-link',
            target: 'https://example.com',
            targetType: 'url',
            meta: {
              title: 'Demo Smart Link',
              description: 'A demonstration of smart link capabilities'
            },
            clickCount: 145,
            status: 'active',
            createdAt: new Date().toISOString(),
            expansions: {
              'affiliate-consent': { enabled: true },
              'poll': { enabled: false }
            }
          }
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          pages: 1
        }
      });
    }
    return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
  }

  try {
    const url = new URL(req.url);
    const page = parseInt(url.searchParams.get('page') || '1');
    const limit = Math.min(parseInt(url.searchParams.get('limit') || '10'), 50);
    const skip = (page - 1) * limit;

    const links = await Link.find({ status: 'active' } as any)
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip)
      .select('-__v')
      .lean()
      .exec();

    const total = await Link.countDocuments({ status: 'active' } as any);

    return NextResponse.json({
      links,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching links:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
