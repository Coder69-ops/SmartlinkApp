
import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    'Please define the MONGODB_URI environment variable inside .env.local'
  );
}

// Extend global type to include mongoose
declare global {
  var mongoose: {
    conn: any;
    promise: Promise<any> | null;
  };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

async function dbConnect() {
  if (cached.conn) {
    // Verify connection is still alive
    try {
      await cached.conn.connection.db.admin().ping();
      return cached.conn;
    } catch (error) {
      console.warn('Stale connection detected, reconnecting...');
      cached.conn = null;
      cached.promise = null;
    }
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      family: 4, // Force IPv4
      autoIndex: process.env.NODE_ENV !== 'production', // Don't auto-build indexes in production
      retryWrites: true,
      connectTimeoutMS: 10000,
      heartbeatFrequencyMS: 30000
    };

    cached.promise = mongoose.connect(MONGODB_URI as string, opts)
      .then((mongoose) => {
        // Log successful connection
        console.info('MongoDB connected successfully');
        
        // Add connection event listeners
        mongoose.connection.on('error', (error) => {
          console.error('MongoDB connection error:', error);
        });
        
        mongoose.connection.on('disconnected', () => {
          console.warn('MongoDB disconnected');
          cached.conn = null;
        });
        
        mongoose.connection.on('reconnected', () => {
          console.info('MongoDB reconnected');
        });

        return mongoose;
      })
      .catch((error) => {
        console.error('MongoDB connection failed:', error);
        cached.promise = null;
        throw error;
      });
  }
  
  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (error) {
    console.error('Database connection error:', error);
    cached.promise = null;
    // If in development, attempt to start with mock data
    if (process.env.NODE_ENV === 'development') {
      console.warn('Running in mock mode due to database connection failure');
      return null;
    }
    throw error;
  }
}

export default dbConnect;
