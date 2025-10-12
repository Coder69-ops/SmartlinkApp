import mongoose, { Schema, models, Document } from 'mongoose';

export interface IEvent extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  startDateTime: Date;
  endDateTime?: Date;
  timezone: string;
  location?: {
    type: 'physical' | 'virtual' | 'hybrid';
    address?: string;
    virtualUrl?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  capacity?: number;
  registrationFields: Array<{
    name: string;
    type: 'text' | 'email' | 'phone' | 'select' | 'checkbox';
    label: string;
    required: boolean;
    options?: string[]; // For select fields
  }>;
  responsesCount: number;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  requiresApproval: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema({
  linkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true, 
    unique: true 
  },
  title: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 200 
  },
  description: { 
    type: String, 
    trim: true,
    maxlength: 2000 
  },
  startDateTime: { 
    type: Date, 
    required: true, 
    index: true 
  },
  endDateTime: Date,
  timezone: { 
    type: String, 
    required: true, 
    default: 'UTC' 
  },
  location: {
    type: { 
      type: String, 
      enum: ['physical', 'virtual', 'hybrid'] 
    },
    address: String,
    virtualUrl: String,
    coordinates: {
      lat: Number,
      lng: Number
    }
  },
  capacity: { 
    type: Number, 
    min: 1 
  },
  registrationFields: [{
    name: { 
      type: String, 
      required: true 
    },
    type: { 
      type: String, 
      enum: ['text', 'email', 'phone', 'select', 'checkbox'], 
      required: true 
    },
    label: { 
      type: String, 
      required: true 
    },
    required: { 
      type: Boolean, 
      default: false 
    },
    options: [String] // For select fields
  }],
  responsesCount: { 
    type: Number, 
    default: 0, 
    min: 0 
  },
  status: { 
    type: String, 
    enum: ['draft', 'published', 'cancelled', 'completed'], 
    default: 'draft' 
  },
  requiresApproval: { 
    type: Boolean, 
    default: false 
  }
}, { 
  timestamps: true 
});

// Indexes for efficient queries (avoid duplicates)
EventSchema.index({ status: 1, startDateTime: 1 });

const Event = models.Event || mongoose.model<IEvent>('Event', EventSchema);

export default Event;