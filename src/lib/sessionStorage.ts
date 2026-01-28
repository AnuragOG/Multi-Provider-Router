import { SessionData } from '../types';

/**
 * Session Storage Interface
 * Defines the contract for session storage implementations
 */
export interface ISessionStorage {
  getSession(sessionId: string): Promise<SessionData | null>;
  saveSession(session: SessionData): Promise<void>;
  updateSession(sessionId: string, provider: string): Promise<void>;
  deleteSession(sessionId: string): Promise<void>;
}

/**
 * In-Memory Session Storage
 * Simple Map-based storage for development and testing
 */
export class InMemorySessionStorage implements ISessionStorage {
  private sessions: Map<string, SessionData> = new Map();

  async getSession(sessionId: string): Promise<SessionData | null> {
    return this.sessions.get(sessionId) || null;
  }

  async saveSession(session: SessionData): Promise<void> {
    this.sessions.set(session.sessionId, {
      ...session,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updateSession(sessionId: string, provider: string): Promise<void> {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.provider = provider;
      session.updatedAt = new Date();
      this.sessions.set(sessionId, session);
    }
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.sessions.delete(sessionId);
  }

  // Utility method for debugging
  getAllSessions(): SessionData[] {
    return Array.from(this.sessions.values());
  }

  clear(): void {
    this.sessions.clear();
  }
}

/**
 * MongoDB Session Storage
 * Production-ready MongoDB implementation
 */
export class MongoDBSessionStorage implements ISessionStorage {
  private client: any;
  private db: any;
  private collection: any;
  private isConnected: boolean = false;

  constructor(private uri: string, private dbName: string = 'provider-router') {}

  private async connect(): Promise<void> {
    if (this.isConnected) return;

    try {
      const { MongoClient } = require('mongodb');
      this.client = new MongoClient(this.uri);
      await this.client.connect();
      this.db = this.client.db(this.dbName);
      this.collection = this.db.collection('sessions');
      
      // Create index on sessionId for faster lookups
      await this.collection.createIndex({ sessionId: 1 }, { unique: true });
      
      this.isConnected = true;
      console.log('Connected to MongoDB');
    } catch (error) {
      console.error('MongoDB connection failed:', error);
      throw error;
    }
  }

  async getSession(sessionId: string): Promise<SessionData | null> {
    await this.connect();
    const session = await this.collection.findOne({ sessionId });
    return session;
  }

  async saveSession(session: SessionData): Promise<void> {
    await this.connect();
    await this.collection.insertOne({
      ...session,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async updateSession(sessionId: string, provider: string): Promise<void> {
    await this.connect();
    await this.collection.updateOne(
      { sessionId },
      {
        $set: {
          provider,
          updatedAt: new Date(),
        },
      }
    );
  }

  async deleteSession(sessionId: string): Promise<void> {
    await this.connect();
    await this.collection.deleteOne({ sessionId });
  }

  async close(): Promise<void> {
    if (this.client) {
      await this.client.close();
      this.isConnected = false;
    }
  }
}

/**
 * Session Storage Factory
 * Creates the appropriate storage implementation based on configuration
 */
export function createSessionStorage(): ISessionStorage {
  const mongoUri = process.env.MONGODB_URI;

  if (mongoUri) {
    console.log('Using MongoDB for session storage');
    return new MongoDBSessionStorage(mongoUri);
  } else {
    console.log('Using in-memory storage for sessions (MongoDB URI not configured)');
    return new InMemorySessionStorage();
  }
}

// Singleton instance
let storageInstance: ISessionStorage | null = null;

export function getSessionStorage(): ISessionStorage {
  if (!storageInstance) {
    storageInstance = createSessionStorage();
  }
  return storageInstance;
}
