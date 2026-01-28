import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Mock Provider B
 * Stable provider - Rarely fails
 * Auth: x-api-key header
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check authentication
  const apiKey = req.headers['x-api-key'];
  const expectedKey = process.env.PROVIDER_B_KEY || 'test-key-provider-b';

  if (!apiKey || apiKey !== expectedKey) {
    return res.status(401).json({ error: 'Unauthorized - Valid x-api-key required' });
  }

  // Simulate failure if ?fail=true
  const shouldFail = req.query.fail === 'true';
  
  if (shouldFail) {
    console.log('[Provider B] Simulating failure');
    return res.status(503).json({ 
      error: 'Provider B is temporarily unavailable',
      provider: 'B'
    });
  }

  // Very rare random failure (2% chance)
  const randomFail = Math.random() < 0.02;
  if (randomFail) {
    console.log('[Provider B] Rare failure occurred');
    return res.status(503).json({ 
      error: 'Provider B encountered an unexpected error',
      provider: 'B'
    });
  }

  // Success response
  const { data } = req.body;
  
  console.log('[Provider B] Request successful', { data });
  
  return res.status(200).json({
    provider: 'B',
    result: `Mock response from Provider B for: ${data}`,
    timestamp: new Date().toISOString(),
    stability: 'stable'
  });
}
