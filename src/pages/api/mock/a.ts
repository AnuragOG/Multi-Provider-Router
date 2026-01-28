import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Mock Provider A
 * Primary provider - Unstable (fails when ?fail=true)
 * Auth: Bearer token
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check authentication
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized - Bearer token required' });
  }

  const token = authHeader.substring(7);
  const expectedToken = process.env.PROVIDER_A_KEY || 'test-key-provider-a';

  if (token !== expectedToken) {
    return res.status(401).json({ error: 'Unauthorized - Invalid token' });
  }

  // Simulate failure if ?fail=true
  const shouldFail = req.query.fail === 'true';
  
  if (shouldFail) {
    console.log('[Provider A] Simulating failure');
    return res.status(503).json({ 
      error: 'Provider A is temporarily unavailable',
      provider: 'A'
    });
  }

  // Random failure simulation (10% chance)
  const randomFail = Math.random() < 0.1;
  if (randomFail) {
    console.log('[Provider A] Random failure occurred');
    return res.status(503).json({ 
      error: 'Provider A encountered an unexpected error',
      provider: 'A'
    });
  }

  // Success response
  const { data } = req.body;
  
  console.log('[Provider A] Request successful', { data });
  
  return res.status(200).json({
    provider: 'A',
    result: `Mock response from Provider A for: ${data}`,
    timestamp: new Date().toISOString(),
    stability: 'unstable'
  });
}
