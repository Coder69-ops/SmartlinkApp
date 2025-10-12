// src/app/api/links/[slug]/increment/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Link } from '@/models';

/**
 * Manual endpoint to increment click count for testing
 * This helps verify that the database update is working
 */
export async function POST(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    
    const { slug } = await params;
    
    // Find the link by slug
    const link = await Link.findOne({ slug });
    
    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }
    
    // Increment click count
    link.clickCount = (link.clickCount || 0) + 1;
    await link.save();
    
    return NextResponse.json({
      success: true,
      slug: link.slug,
      clickCount: link.clickCount,
      message: `Click count incremented to ${link.clickCount}`
    });
  } catch (error) {
    console.error('Error incrementing click count:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}

/**
 * Get current click count for a link
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    await dbConnect();
    
    const { slug } = await params;
    
    const link = await Link.findOne({ slug }).select('slug clickCount target');
    
    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }
    
    return NextResponse.json({
      slug: link.slug,
      target: link.target,
      clickCount: link.clickCount || 0
    });
  } catch (error) {
    console.error('Error fetching click count:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}
