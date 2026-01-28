import type { NextApiRequest, NextApiResponse } from 'next';
import { PROVIDERS } from '../../config/providers';

/**
 * Health Check Endpoint
 * GET /api/health
 * 
 * Returns the health status of the application and providers
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const health = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    providers: PROVIDERS.map(p => ({
      name: p.name,
      priority: p.priority,
      isStable: p.isStable,
      authType: p.authType
    })),
    storage: process.env.MONGODB_URI ? 'MongoDB' : 'In-Memory',
    version: '1.0.0'
  };

  return res.status(200).json(health);
}
