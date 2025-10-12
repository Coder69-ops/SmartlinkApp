import mongoose, { Schema, models, Document } from 'mongoose';

export interface IRSVP extends Document {
  _id: mongoose.Types.ObjectId;
  eventId: mongoose.Types.ObjectId;
  timestamp: Date;
  attendee: {
    name: string;
    email: string;
    phone?: string;
    customFields?: Record<string, any>;
  };
  status: 'going' | 'waitlist' | 'maybe' | 'declined';
  sourceLinkId: mongoose.Types.ObjectId;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  checkedIn: boolean;
  checkedInAt?: Date;
}

const RSVPSchema = new Schema({
  eventId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Event', 
    required: true, 
    index: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now, 
    index: true 
  },
  attendee: {
    name: { 
      type: String, 
      required: true, 
      trim: true,
      maxlength: 100 
    },
    email: { 
      type: String, 
      required: true, 
      lowercase: true,
      validate: {
        validator: function(v: string) {
          return /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v);
        },
        message: 'Invalid email format'
      }
    },
    phone: String,
    customFields: Schema.Types.Mixed
  },
  status: { 
    type: String, 
    enum: ['going', 'waitlist', 'maybe', 'declined'], 
    required: true, 
    default: 'going' 
  },
  sourceLinkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true 
  },
  approvalStatus: { 
    type: String, 
    enum: ['pending', 'approved', 'rejected'], 
    default: 'approved' 
  },
  checkedIn: { 
    type: Boolean, 
    default: false 
  },
  checkedInAt: Date
}, { 
  timestamps: false 
});

// Compound indexes for efficient queries (avoid duplicates)
RSVPSchema.index({ eventId: 1, 'attendee.email': 1 }, { unique: true }); // Prevent duplicate RSVPs
RSVPSchema.index({ eventId: 1, status: 1 });
RSVPSchema.index({ eventId: 1, approvalStatus: 1 });

const RSVP = models.RSVP || mongoose.model<IRSVP>('RSVP', RSVPSchema);

export default RSVP;