import mongoose, { Schema, models, Document } from 'mongoose';

export interface IClick extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  timestamp: Date;
  ipHash: string;
  userAgentHash: string;
  geo: {
    country: string;
    city?: string;
    region?: string;
  };
  device: {
    type: 'mobile' | 'tablet' | 'desktop';
    os?: string;
    browser?: string;
  };
  referrer?: string;
  campaign?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_term?: string;
    utm_content?: string;
  };
  result: 'redirect' | 'miniPage' | 'blocked' | 'mini';
  latencyMs?: number;
  suspectedBot: boolean;
  sessionId?: string;
}

const ClickSchema = new Schema({
  linkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true, 
    index: true 
  },
  timestamp: { 
    type: Date, 
    default: Date.now
  },
  ipHash: { 
    type: String, 
    required: true 
  },
  userAgentHash: { 
    type: String, 
    required: true 
  },
  geo: {
    country: { type: String, required: true },
    city: String,
    region: String
  },
  device: {
    type: { 
      type: String, 
      enum: ['mobile', 'tablet', 'desktop'], 
      required: true 
    },
    os: String,
    browser: String
  },
  referrer: String,
  campaign: {
    utm_source: String,
    utm_medium: String,
    utm_campaign: String,
    utm_term: String,
    utm_content: String
  },
  result: { 
    type: String, 
    enum: ['redirect', 'miniPage', 'blocked', 'mini'], 
    required: true 
  },
  latencyMs: Number,
  suspectedBot: { 
    type: Boolean, 
    default: false 
  },
  sessionId: String
}, { 
  timestamps: false // We use our own timestamp field
});

// Compound indexes for efficient analytics queries (avoid duplicates)
ClickSchema.index({ linkId: 1, timestamp: -1 });
ClickSchema.index({ linkId: 1, 'geo.country': 1 });
ClickSchema.index({ linkId: 1, 'device.type': 1 });
ClickSchema.index({ linkId: 1, suspectedBot: 1, timestamp: -1 });
// TTL on timestamp for retention
ClickSchema.index({ timestamp: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 365 });

const Click = models.Click || mongoose.model<IClick>('Click', ClickSchema);

export default Click;