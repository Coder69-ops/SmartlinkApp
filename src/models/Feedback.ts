import mongoose, { Schema, models, Document } from 'mongoose';

export interface IFeedback extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  timestamp: Date;
  vote: 'up' | 'down';
  note?: string;
  context: {
    geo: {
      country: string;
      city?: string;
    };
    device: {
      type: 'mobile' | 'tablet' | 'desktop';
    };
    sessionId?: string;
  };
}

const FeedbackSchema = new Schema({
  linkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true, 
    index: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now, 
    index: true 
  },
  vote: { 
    type: String, 
    enum: ['up', 'down'], 
    required: true 
  },
  note: { 
    type: String, 
    maxlength: 500,
    trim: true 
  },
  context: {
    geo: {
      country: { type: String, required: true },
      city: String
    },
    device: {
      type: { 
        type: String, 
        enum: ['mobile', 'tablet', 'desktop'], 
        required: true 
      }
    },
    sessionId: String
  }
}, { 
  timestamps: false 
});

// Indexes for efficient queries (avoid duplicates)
FeedbackSchema.index({ linkId: 1, timestamp: -1 });

const Feedback = models.Feedback || mongoose.model<IFeedback>('Feedback', FeedbackSchema);

export default Feedback;