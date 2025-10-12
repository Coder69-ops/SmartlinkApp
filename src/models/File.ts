import mongoose, { Schema, models, Document } from 'mongoose';

export interface IFile extends Document {
  _id: mongoose.Types.ObjectId;
  linkId: mongoose.Types.ObjectId;
  ownerId?: mongoose.Types.ObjectId;
  originalName: string;
  storageKey: string;
  mimeType: string;
  size: number;
  scan: {
    status: 'pending' | 'clean' | 'flagged' | 'error';
    scannedAt?: Date;
    details?: string;
  };
  downloadCount: number;
  expiryAt?: Date;
  metadata?: {
    width?: number;
    height?: number;
    duration?: number; // For videos
    pages?: number; // For PDFs
  };
  createdAt: Date;
  updatedAt: Date;
}

const FileSchema = new Schema({
  linkId: { 
    type: Schema.Types.ObjectId, 
    ref: 'Link', 
    required: true, 
    unique: true 
  },
  ownerId: { 
    type: Schema.Types.ObjectId, 
    ref: 'User' 
  },
  originalName: { 
    type: String, 
    required: true, 
    trim: true,
    maxlength: 255 
  },
  storageKey: { 
    type: String, 
    required: true, 
    unique: true 
  },
  mimeType: { 
    type: String, 
    required: true 
  },
  size: { 
    type: Number, 
    required: true, 
    min: 0 
  },
  scan: {
    status: { 
      type: String, 
      enum: ['pending', 'clean', 'flagged', 'error'], 
      default: 'pending' 
    },
    scannedAt: Date,
    details: String
  },
  downloadCount: { 
    type: Number, 
    default: 0, 
    min: 0 
  },
  expiryAt: { 
    type: Date, 
    index: true 
  },
  metadata: {
    width: Number,
    height: Number,
    duration: Number,
    pages: Number
  }
}, { 
  timestamps: true 
});

// Indexes for efficient queries (avoid duplicates)
FileSchema.index({ 'scan.status': 1 });
FileSchema.index({ ownerId: 1, createdAt: -1 });

const File = models.File || mongoose.model<IFile>('File', FileSchema);

export default File;