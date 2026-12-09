import mongoose from 'mongoose';
import { env } from './env.js';

let mongoMemoryServerInstance: any = null;

export async function connectDB(): Promise<void> {
  try {
    let connectionUri = env.MONGODB_URI;

    // Check if we should attempt MongoMemoryServer if live URI is not reached or explicitly requested
    if ((env.USE_MEMORY_DB || process.env.USE_MEMORY_DB === 'true' || process.env.NODE_ENV === 'test') && env.NODE_ENV !== 'production') {
      try {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoMemoryServerInstance = await MongoMemoryServer.create({
          instance: {
            dbName: 'servicehub'
          }
        });
        connectionUri = mongoMemoryServerInstance.getUri();
        console.log(`[DB] MongoMemoryServer started at ${connectionUri}`);
      } catch (memErr) {
        console.warn('[DB] Could not start MongoMemoryServer, falling back to standard URI:', memErr);
      }
    }

    mongoose.set('strictQuery', true);
    await mongoose.connect(connectionUri, {
      serverSelectionTimeoutMS: 5000,
    });

    console.log(`[DB] Connected to MongoDB at ${mongoose.connection.host}:${mongoose.connection.port}/${mongoose.connection.name}`);
  } catch (error) {
    console.error('[DB] Primary MongoDB connection failed:', error);
    // If connection to default mongodb failed and memory server wasn't started yet, attempt memory server fallback
    if (!mongoMemoryServerInstance && env.NODE_ENV !== 'production') {
      try {
        console.log('[DB] Attempting automatic fallback to in-memory Mongo server for development...');
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        mongoMemoryServerInstance = await MongoMemoryServer.create({
          instance: {
            dbName: 'servicehub'
          }
        });
        const memUri = mongoMemoryServerInstance.getUri();
        await mongoose.connect(memUri);
        console.log(`[DB] Connected successfully to fallback MongoMemoryServer at ${memUri}`);
        return;
      } catch (fallbackError) {
        console.error('[DB] Fallback in-memory database failed:', fallbackError);
      }
    }
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  try {
    await mongoose.disconnect();
    if (mongoMemoryServerInstance) {
      await mongoMemoryServerInstance.stop();
    }
    console.log('[DB] Disconnected from MongoDB');
  } catch (error) {
    console.error('[DB] Error during disconnection:', error);
  }
}
