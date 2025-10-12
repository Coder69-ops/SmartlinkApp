import mongoose, { Schema, models, Document } from 'mongoose';

export interface ICampaign extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  utmDefaults: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_term?: string;
    utm_content?: string;
  };
  rewardsConfig?: {
    enabled: boolean;
    type: 'points' | 'discount' | 'cashback';
    value: number;
    conditions: {
      minClicks?: number;
      minConversions?: number;
      timeLimit?: Date;
    };
  };
  headlineTests: Array<{
    id: string;
    text: string;
    weight: number; // For A/B testing distribution
    stats: {
      impressions: number;
      clicks: number;
      conversions: number;
    };
    status: 'active' | 'paused' | 'winner';
  }>;
  referrals: Array<{
    code: string;
    createdBy?: string; // User identifier or anonymous session
    scans: number;
    conversions: number;
    reward?: {
      type: 'points' | 'discount';
      value: number;
      claimed: boolean;
    };
  }>;
  status: 'draft' | 'active' | 'paused' | 'completed';
  startDate?: Date;
  endDate?: Date;
  budget?: {
    total: number;
    spent: number;
    currency: string;
  };
  goals: {
    clicks?: number;
    conversions?: number;
    revenue?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const CampaignSchema = new Schema({
  linkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true, 
    unique: true 
  },
  name: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 100 
  },
  description: { 
    type: String, 
    trim: true,
    maxlength: 500 
  },
  utmDefaults: {
    utm_source: String,
    utm_medium: String,
    utm_campaign: String,
    utm_term: String,
    utm_content: String
  },
  rewardsConfig: {
    enabled: { 
      type: Boolean, 
      default: false 
    },
    type: { 
      type: String, 
      enum: ['points', 'discount', 'cashback'] 
    },
    value: Number,
    conditions: {
      minClicks: Number,
      minConversions: Number,
      timeLimit: Date
    }
  },
  headlineTests: [{
    id: { 
      type: String, 
      required: true 
    },
    text: { 
      type: String, 
      required: true,
      maxlength: 200 
    },
    weight: { 
      type: Number, 
      default: 1, 
      min: 0, 
      max: 100 
    },
    stats: {
      impressions: { type: Number, default: 0 },
      clicks: { type: Number, default: 0 },
      conversions: { type: Number, default: 0 }
    },
    status: { 
      type: String, 
      enum: ['active', 'paused', 'winner'], 
      default: 'active' 
    }
  }],
  referrals: [{
    code: { 
      type: String, 
      required: true, 
      unique: true,
      uppercase: true,
      minlength: 4,
      maxlength: 12
    },
    createdBy: String,
    scans: { type: Number, default: 0 },
    conversions: { type: Number, default: 0 },
    reward: {
      type: { 
        type: String, 
        enum: ['points', 'discount'] 
      },
      value: Number,
      claimed: { type: Boolean, default: false }
    }
  }],
  status: { 
    type: String, 
    enum: ['draft', 'active', 'paused', 'completed'], 
    default: 'draft' 
  },
  startDate: Date,
  endDate: Date,
  budget: {
    total: Number,
    spent: { type: Number, default: 0 },
    currency: { type: String, default: 'USD' }
  },
  goals: {
    clicks: Number,
    conversions: Number,
    revenue: Number
  }
}, { 
  timestamps: true 
});

// Indexes for efficient queries (avoid duplicates)
CampaignSchema.index({ status: 1, startDate: 1 });

const Campaign = models.Campaign || mongoose.model<ICampaign>('Campaign', CampaignSchema);

export default Campaign;