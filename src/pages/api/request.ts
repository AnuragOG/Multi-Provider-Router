import type { NextApiRequest, NextApiResponse } from 'next';
import { RequestPayload } from '../../types';
import { routerService } from '../../lib/routerService';
import { logger } from '../../lib/logger';

/**
 * Main Request Handler
 * POST /api/request
 * 
 * Handles incoming requests and routes them to appropriate providers
 * with automatic failover support
 */
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ 
      error: 'Method not allowed',
      message: 'This endpoint only accepts POST requests'
    });
  }

  try {
    // Validate request payload
    const { userId, sessionId, data } = req.body as RequestPayload;

    if (!userId || !sessionId || !data) {
      logger.warn('Invalid request payload', { body: req.body });
      
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Missing required fields: userId, sessionId, and data are required',
        received: { userId, sessionId, data: data ? 'present' : 'missing' }
      });
    }

    // Log incoming request
    logger.info('Incoming request', { userId, sessionId });

    // Get base URL for internal API calls
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const host = req.headers.host;
    const baseUrl = `${protocol}://${host}`;

    // Route the request
    const result = await routerService.route(
      { userId, sessionId, data },
      baseUrl
    );

    // Handle result
    if (result.success) {
      return res.status(200).json({
        success: true,
        provider: result.provider,
        data: result.data,
        failover: result.failoverOccurred ? {
          occurred: true,
          originalProvider: result.originalProvider
        } : {
          occurred: false
        }
      });
    } else {
      logger.error('Request failed', { 
        sessionId, 
        provider: result.provider,
        error: result.error 
      });

      return res.status(503).json({
        success: false,
        error: result.error,
        provider: result.provider,
        failover: result.failoverOccurred ? {
          occurred: true,
          originalProvider: result.originalProvider
        } : {
          occurred: false
        }
      });
    }

  } catch (error: any) {
    logger.error('Unexpected error in request handler', { 
      error: error.message,
      stack: error.stack 
    });

    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message
    });
  }
}
