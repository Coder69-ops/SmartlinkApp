// src/app/api/feedback/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Link } from '@/models';
import FeedbackModel, { type IFeedback } from '@/models/Feedback';
import { checkRateLimit } from '@/lib/analytics';
import type { Model } from 'mongoose';

// Type assertion to help TypeScript understand FeedbackModel is a Mongoose model
const Feedback = FeedbackModel as Model<IFeedback>;

export async function POST(req: Request) {
  await dbConnect();

  try {
    const { linkId, slug, vote, note, context } = await req.json();

    // Rate limiting
    const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const rateLimit = await checkRateLimit(`feedback:${clientIP}`, 10, 60000); // 10 feedback per minute
    
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Validate input
    if (!vote || !['up', 'down'].includes(vote)) {
      return NextResponse.json({ error: 'Valid vote (up/down) is required' }, { status: 400 });
    }

    // Get link by ID or slug
    let link;
    if (linkId) {
      link = await Link.findById(linkId);
    } else if (slug) {
      link = await Link.findOne({ slug });
    } else {
      return NextResponse.json({ error: 'Link ID or slug is required' }, { status: 400 });
    }

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Create feedback
    const feedback = new Feedback({
      linkId: link._id,
      vote,
      note: note ? note.trim().substring(0, 500) : undefined,
      context: {
        geo: {
          country: context?.country || 'Unknown'
        },
        device: {
          type: context?.device || 'desktop'
        },
        sessionId: context?.sessionId
      }
    });

    await feedback.save();

    return NextResponse.json({ 
      success: true, 
      feedbackId: feedback._id 
    }, { status: 201 });

  } catch (error) {
    console.error('Error submitting feedback:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}

export async function GET(req: Request) {
  await dbConnect();

  try {
    const url = new URL(req.url);
    const linkId = url.searchParams.get('linkId');
    const slug = url.searchParams.get('slug');

    if (!linkId && !slug) {
      return NextResponse.json({ error: 'Link ID or slug is required' }, { status: 400 });
    }

    // Get link
    let link;
    if (linkId) {
      link = await Link.findById(linkId);
    } else {
      link = await Link.findOne({ slug });
    }

    if (!link) {
      return NextResponse.json({ error: 'Link not found' }, { status: 404 });
    }

    // Get feedback summary
    const [feedbackList, upVotes, downVotes] = await Promise.all([
      Feedback.find({ linkId: link._id })
        .sort({ timestamp: -1 })
        .limit(50)
        .select('vote note timestamp context'),
      Feedback.countDocuments({ linkId: link._id, vote: 'up' }),
      Feedback.countDocuments({ linkId: link._id, vote: 'down' })
    ]);

    const total = upVotes + downVotes;
    const helpfulPercentage = total > 0 ? Math.round((upVotes / total) * 100) : 0;

    return NextResponse.json({
      summary: {
        total,
        upVotes,
        downVotes,
        helpfulPercentage
      },
      feedback: feedbackList
    });

  } catch (error) {
    console.error('Error fetching feedback:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}