// src/app/api/events/rsvp/route.ts
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import { Link } from '@/models';
import EventModel, { type IEvent } from '@/models/Event';
import RSVPModel, { type IRSVP } from '@/models/RSVP';
import { checkRateLimit } from '@/lib/analytics';
import type { Model } from 'mongoose';

// Type assertions to help TypeScript understand these are Mongoose models
const Event = EventModel as Model<IEvent>;
const RSVP = RSVPModel as Model<IRSVP>;

export async function POST(req: Request) {
  await dbConnect();

  try {
    const { eventId, attendee, sourceLinkId } = await req.json();

    // Rate limiting
    const clientIP = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
    const rateLimit = await checkRateLimit(`rsvp:${clientIP}`, 5, 60000); // 5 RSVPs per minute
    
    if (!rateLimit.allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Validate input
    if (!eventId || !attendee?.name || !attendee?.email) {
      return NextResponse.json({ 
        error: 'Event ID, attendee name, and email are required' 
      }, { status: 400 });
    }

    // Get event
    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check if event is still accepting RSVPs
    if (event.status !== 'published') {
      return NextResponse.json({ 
        error: 'Event is not accepting registrations' 
      }, { status: 400 });
    }

    // Check capacity
    let status = 'going';
    if (event.capacity && event.responsesCount >= event.capacity) {
      status = 'waitlist';
    }

    // Check for duplicate RSVP
    const existingRSVP = await RSVP.findOne({ 
      eventId, 
      'attendee.email': attendee.email.toLowerCase() 
    });

    if (existingRSVP) {
      return NextResponse.json({ 
        error: 'You have already registered for this event' 
      }, { status: 400 });
    }

    // Create RSVP
    const rsvp = new RSVP({
      eventId,
      attendee: {
        name: attendee.name.trim(),
        email: attendee.email.toLowerCase().trim(),
        phone: attendee.phone?.trim(),
        customFields: attendee.customFields || {}
      },
      status,
      sourceLinkId,
      approvalStatus: event.requiresApproval ? 'pending' : 'approved'
    });

    await rsvp.save();

    // Update event response count
    await Event.findByIdAndUpdate(eventId, {
      $inc: { responsesCount: 1 }
    });

    // Generate calendar event data
    const calendarData = {
      title: event.title,
      start: event.startDateTime.toISOString(),
      end: event.endDateTime?.toISOString() || event.startDateTime.toISOString(),
      description: event.description || '',
      location: event.location?.address || event.location?.virtualUrl || ''
    };

    return NextResponse.json({
      success: true,
      rsvpId: rsvp._id,
      status: rsvp.status,
      approvalStatus: rsvp.approvalStatus,
      event: {
        title: event.title,
        startDateTime: event.startDateTime,
        location: event.location
      },
      calendar: calendarData
    }, { status: 201 });

  } catch (error) {
    console.error('Error creating RSVP:', error);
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
    const eventId = url.searchParams.get('eventId');

    if (!eventId) {
      return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    const rsvps = await RSVP.find({ eventId })
      .sort({ timestamp: -1 })
      .select('attendee.name attendee.email status approvalStatus timestamp');

    const summary = {
      total: event.responsesCount,
      going: await RSVP.countDocuments({ eventId, status: 'going' }),
      waitlist: await RSVP.countDocuments({ eventId, status: 'waitlist' }),
      pending: await RSVP.countDocuments({ eventId, approvalStatus: 'pending' })
    };

    return NextResponse.json({
      event: {
        title: event.title,
        capacity: event.capacity,
        startDateTime: event.startDateTime
      },
      summary,
      rsvps
    });

  } catch (error) {
    console.error('Error fetching RSVPs:', error);
    return NextResponse.json({ 
      error: 'Internal Server Error',
      details: process.env.NODE_ENV === 'development' ? (error as Error).message : undefined
    }, { status: 500 });
  }
}