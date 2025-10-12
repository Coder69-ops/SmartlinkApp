import mongoose, { Schema, models, Document } from 'mongoose';

export interface IAISuggestion extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  timestamp: Date;
  triggers: {
    trafficSpike?: boolean;
    geoSkew?: {
      country: string;
      percentage: number;
    };
    deviceSkew?: {
      type: 'mobile' | 'desktop' | 'tablet';
      percentage: number;
    };
    lowEngagement?: boolean;
    highBounceRate?: boolean;
  };
  recommended: Array<{
    expansionKey: string;
    reason: string;
    expectedLift?: number; // Percentage improvement expected
    confidence: number; // 0-100 confidence score
    priority: 'high' | 'medium' | 'low';
  }>;
  appliedByUser?: {
    expansionKey: string;
    appliedAt: Date;
    actualLift?: number; // Measured improvement after application
  }[];
  status: 'pending' | 'viewed' | 'applied' | 'dismissed';
  dismissedAt?: Date;
  dismissalReason?: string;
}

const AISuggestionSchema = new Schema({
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
  triggers: {
    trafficSpike: Boolean,
    geoSkew: {
      country: String,
      percentage: { type: Number, min: 0, max: 100 }
    },
    deviceSkew: {
      type: { 
        type: String, 
        enum: ['mobile', 'desktop', 'tablet'] 
      },
      percentage: { type: Number, min: 0, max: 100 }
    },
    lowEngagement: Boolean,
    highBounceRate: Boolean
  },
  recommended: [{
    expansionKey: { 
      type: String, 
      required: true 
    },
    reason: { 
      type: String, 
      required: true,
      maxlength: 500 
    },
    expectedLift: { 
      type: Number, 
      min: 0, 
      max: 1000 
    },
    confidence: { 
      type: Number, 
      required: true, 
      min: 0, 
      max: 100 
    },
    priority: { 
      type: String, 
      enum: ['high', 'medium', 'low'], 
      required: true 
    }
  }],
  appliedByUser: [{
    expansionKey: { 
      type: String, 
      required: true 
    },
    appliedAt: { 
      type: Date, 
      required: true 
    },
    actualLift: Number
  }],
  status: { 
    type: String, 
    enum: ['pending', 'viewed', 'applied', 'dismissed'], 
    default: 'pending' 
  },
  dismissedAt: Date,
  dismissalReason: String
}, { 
  timestamps: false 
});

// Indexes for efficient queries
AISuggestionSchema.index({ linkId: 1, status: 1 });
AISuggestionSchema.index({ linkId: 1, timestamp: -1 });
AISuggestionSchema.index({ status: 1, timestamp: -1 });

const AISuggestion = models.AISuggestion || mongoose.model<IAISuggestion>('AISuggestion', AISuggestionSchema);

export default AISuggestion;