
import mongoose, { Schema, models, Document } from 'mongoose';
import { nanoid } from 'nanoid';

export interface ILink extends Document {
  _id: mongoose.Types.ObjectId;
  slug: string;
  targetType: string;
  target: string;
  meta?: {
    title?: string;
    description?: string;
    image?: string;
  };
  qr: {
    svgUrl?: string;
    pngUrl?: string;
  };
  status: 'active' | 'expired' | 'mutating';
  rules: {
    expiryAt?: Date;
    clickCap?: number;
    timeWindows?: Array<{
      start: string;
      end: string;
      days?: number[];
    }>;
    deviceRules?: {
      mobileTarget?: string;
      desktopTarget?: string;
    };
    geoRules?: Array<{
      country: string;
      target?: string;
      message?: string;
    }>;
  };
  expansions: Record<string, {
    enabled: boolean;
    config?: any;
  }>;
  ownerId?: mongoose.Types.ObjectId;
  clickCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const LinkSchema = new Schema({
  slug: { type: String, unique: true, index: true, required: true },
  targetType: { 
    type: String,
    default: 'url'
  },
  target: { 
    type: String, 
    required: true,
    validate: [{
      validator: function(this: any, v: string): boolean {
        // Allow text content for certain types
        if (['text', 'poll', 'form'].includes(this.targetType)) {
          return true;
        }

        // Smart URL correction
        if (!v.match(/^[a-zA-Z]+:\/\//)) {
          // If looks like a domain, add https://
          if (v.match(/^[a-zA-Z0-9][a-zA-Z0-9-_.]+\.[a-zA-Z]{2,}/) && !v.includes(' ')) {
            this.target = `https://${v}`;
            return true;
          }
          
          // If it's a relative path, make it absolute
          if (v.startsWith('/')) {
            this.target = `https://yourwebsite.com${v}`;
            return true;
          }
        }

        try {
          const url = new URL(v);
          
          // Allow common safe protocols
          const safeProtocols = ['http:', 'https:', 'mailto:', 'tel:', 'sms:', 'maps:'];
          if (!safeProtocols.includes(url.protocol)) {
            return false;
          }

          // Auto-detect type from URL
          if (this.targetType === 'url') {
            if (url.hostname.match(/youtube\.com|vimeo\.com|dailymotion\.com/)) {
              this.targetType = 'video';
            } else if (url.hostname.match(/facebook\.com|twitter\.com|instagram\.com|linkedin\.com|tiktok\.com/)) {
              this.targetType = 'social';
            }
          }

          return true;
        } catch (e) {
          // If not a URL and not already text, convert to text type
          if (!['text', 'poll', 'form'].includes(this.targetType)) {
            this.targetType = 'text';
          }
          return true;
        }
      },
      message: 'Invalid or unsafe URL. URLs must use http:, https:, mailto:, tel:, sms: or maps: protocols.'
    }]
  },

  meta: {
    title: String,
    description: String,
    image: String
  },
  
  qr: { 
    svgUrl: String, 
    pngUrl: String 
  },
  status: { type: String, enum: ['active', 'expired', 'mutating'], default: 'active' },
  rules: {
    expiryAt: Date,
    clickCap: Number,
    timeWindows: [{ start: String, end: String, days: [Number] }],
    deviceRules: { mobileTarget: String, desktopTarget: String },
    geoRules: [{ country: String, target: String, message: String }]
  },
  expansions: { 
    type: Schema.Types.Mixed, 
    default: {},
    validate: [{
      validator: function(expansions: Record<string, any>) {
        // Validate each expansion has required structure
        return Object.values(expansions).every(exp => 
          typeof exp === 'object' && 
          typeof exp.enabled === 'boolean' &&
          (!exp.config || typeof exp.config === 'object')
        );
      },
      message: 'Each expansion must have enabled boolean and optional config object'
    }]
  }, // key → { enabled, config }
  ownerId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
  },
  clickCount: { 
    type: Number, 
    default: 0, 
    min: 0 
  }
}, { timestamps: true });

// Indexes for efficient queries
LinkSchema.index({ ownerId: 1, createdAt: -1 });
LinkSchema.index({ status: 1 });

// TTL index for expired links - auto cleanup after 30 days
LinkSchema.index({ 'rules.expiryAt': 1 }, { 
  expireAfterSeconds: 30 * 24 * 60 * 60,
  partialFilterExpression: { 'rules.expiryAt': { $exists: true } }
});

// Pre-save hooks for smart link processing
LinkSchema.pre('save', function(next) {
  // Auto-generate slug if not provided
  if (!this.slug) {
    this.slug = nanoid(7);
  }

  // Smart URL processing for better UX
  if (this.target && typeof this.target === 'string') {
    // Clean up common URL issues
    this.target = this.target
      .trim()
      .replace(/\s+/g, '') // Remove spaces
      .replace(/^(?!https?:\/\/)(?!mailto:)(?!tel:)([^\/]+\.[^\/]+)/, 'https://$1'); // Add https:// if missing

    // Convert common short URLs to full ones
    const shortUrlMap: { [key: string]: string } = {
      't.co': 'twitter.com',
      'youtu.be': 'youtube.com/watch',
      'goo.gl': 'google.com',
      'bit.ly': '',
      'fb.me': 'facebook.com',
      'amzn.to': 'amazon.com',
    };

    try {
      const url = new URL(this.target);
      const mappedDomain = shortUrlMap[url.hostname];
      // Domain mapping can be used for future features
    } catch (e) {
      // Not a valid URL, but that's okay - validation will handle it
    }
  }

  next();
});

// Click tracking middleware
LinkSchema.methods.incrementClickCount = async function() {
  this.clickCount = (this.clickCount || 0) + 1;
  
  // Check click cap if set
  if (this.rules?.clickCap && this.clickCount >= this.rules.clickCap) {
    this.status = 'expired';
  }
  
  await this.save();
};

// Simplified pre-save hook
LinkSchema.pre('save', function(next) {
  if (!this.slug) {
    this.slug = nanoid(7);
  }
  next();
});

// Make sure we have timestamps
LinkSchema.set('timestamps', true);

const Link = (models.Link || mongoose.model<ILink>('Link', LinkSchema)) as mongoose.Model<ILink>;

export default Link;
