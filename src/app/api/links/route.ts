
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
    await dbConnect();
    
    const body = await req.json();
    const { target } = body;

    if (!target) {
      return NextResponse.json({ error: 'Target URL is required' }, { status: 400 });
    }

    // Auto-fix URL format
    let processedTarget = target;
    if (!target.match(/^[a-zA-Z]+:\/\//)) {
      processedTarget = `https://${target}`;
    }

    // Generate unique slug
    const slug = await generateUniqueSlug();

    // Generate QR codes
  const shortUrl = buildShortUrl(slug, req.headers as any);
    const qrCodes = await generateQRCodes(shortUrl);

    const newLink = await Link.create({
      target: processedTarget,
      slug,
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
