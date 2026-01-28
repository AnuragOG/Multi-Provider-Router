import type { NextApiRequest, NextApiResponse } from 'next';

/**
 * Mock Provider C
 * Fallback provider - Never fails
 * Auth: Query parameter ?key=
 */
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Check authentication via query parameter
  const apiKey = req.query.key;
  const expectedKey = process.env.PROVIDER_C_KEY || 'test-key-provider-c';

  if (!apiKey || apiKey !== expectedKey) {
    return res.status(401).json({ error: 'Unauthorized - Valid key parameter required' });
  }

  // Provider C never fails (except for explicit fail parameter for testing)
  const shouldFail = req.query.fail === 'true';
  
  if (shouldFail) {
    console.log('[Provider C] Explicit failure requested (testing only)');
    return res.status(503).json({ 
      error: 'Provider C explicitly failed (testing mode)',
      provider: 'C'
    });
  }

  // Always succeed
  const { data } = req.body;
  
  console.log('[Provider C] Request successful (fallback)', { data });
  
  return res.status(200).json({
    provider: 'C',
    result: `Mock response from Provider C (fallback) for: ${data}`,
    timestamp: new Date().toISOString(),
    stability: 'always-available'
  });
}
