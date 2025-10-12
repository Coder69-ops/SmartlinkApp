import mongoose, { Schema, models, Document } from 'mongoose';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email?: string;
  authProvider?: 'google' | 'email' | 'anonymous';
  roles: string[];
  plan: 'free' | 'premium' | 'enterprise';
  preferences: {
    language: string;
    timezone: string;
    theme: 'light' | 'dark' | 'auto';
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema({
  email: { 
    type: String, 
    sparse: true, // Allows multiple null values for anonymous users
    validate: {
      validator: function(v: string) {
        return !v || /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  authProvider: { 
    type: String, 
    enum: ['google', 'email', 'anonymous'], 
    default: 'anonymous' 
  },
  roles: [{ 
    type: String, 
    enum: ['user', 'admin', 'moderator'], 
    default: 'user' 
  }],
  plan: { 
    type: String, 
    enum: ['free', 'premium', 'enterprise'], 
    default: 'free' 
  },
  preferences: {
    language: { type: String, default: 'en' },
    timezone: { type: String, default: 'UTC' },
    theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'auto' }
  }
}, { 
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for efficient queries (avoid duplicating built-in/sparse index on email)
UserSchema.index({ authProvider: 1 });
UserSchema.index({ createdAt: -1 });

const User = models.User || mongoose.model<IUser>('User', UserSchema);

export default User;