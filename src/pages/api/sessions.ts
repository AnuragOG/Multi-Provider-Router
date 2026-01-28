import type { NextApiRequest, NextApiResponse } from 'next';
import { getSessionStorage, InMemorySessionStorage } from '../../lib/sessionStorage';

/**
 * Sessions Endpoint (Debug Only)
 * GET /api/sessions
 * 
 * Returns all active sessions (only works with in-memory storage)
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const storage = getSessionStorage();

    // Only works with in-memory storage
    if (storage instanceof InMemorySessionStorage) {
      const sessions = storage.getAllSessions();
      
      return res.status(200).json({
        count: sessions.length,
        sessions: sessions.map(s => ({
          sessionId: s.sessionId,
          userId: s.userId,
          provider: s.provider,
          createdAt: s.createdAt,
          updatedAt: s.updatedAt
        }))
      });
    } else {
      return res.status(501).json({
        error: 'Not implemented',
        message: 'Session listing is only available with in-memory storage'
      });
    }
  } catch (error: any) {
    return res.status(500).json({
      error: 'Internal server error',
      message: error.message
    });
  }
}
