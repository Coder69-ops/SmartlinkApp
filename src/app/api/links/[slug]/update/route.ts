import { NextRequest, NextResponse } from 'next/server';
import Link from '@/models/Link';
import connectDB from '@/lib/db';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();

    const body = await request.json();
    const { slug: newSlug, target, status, meta } = body;
    const params = await context.params;

    // Find the link by ID (params.slug is actually the ID in this case)
    const link = await Link.findById(params.slug);

    if (!link) {
      return NextResponse.json(
        { error: 'Link not found' },
        { status: 404 }
      );
    }

    // Check if the new slug is already taken (if changing slug)
    if (newSlug && newSlug !== link.slug) {
      const existingLink = await Link.findOne({ slug: newSlug });
      if (existingLink) {
        return NextResponse.json(
          { error: 'This slug is already in use' },
          { status: 400 }
        );
      }
      link.slug = newSlug;
    }

    // Update fields if provided
    if (target) link.target = target;
    if (status) link.status = status;
    if (meta) {
      link.meta = {
        ...link.meta,
        ...meta
      };
    }

    await link.save();

    return NextResponse.json({
      success: true,
      link: {
        _id: link._id,
        slug: link.slug,
        target: link.target,
        targetType: link.targetType,
        status: link.status,
        meta: link.meta,
        clickCount: link.clickCount,
        createdAt: link.createdAt,
        expansions: link.expansions
      }
    });
  } catch (error) {
    console.error('Error updating link:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    await connectDB();
    const params = await context.params;

    const link = await Link.findByIdAndDelete(params.slug);

    if (!link) {
      return NextResponse.json(
        { error: 'Link not found' },
        { status: 404 }
      );
    }

    // TODO: Also delete associated analytics data if needed
    // await Click.deleteMany({ linkId: params.slug });

    return NextResponse.json({
      success: true,
      message: 'Link deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting link:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
