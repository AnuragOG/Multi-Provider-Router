import { Provider, RequestPayload, RouteResult, SessionData } from '../types';
import { getProviderByName, getNextProvider, getRandomProvider } from '../config/providers';
import { getSessionStorage } from './sessionStorage';
import { providerClient } from './providerClient';
import { logger } from './logger';

/**
 * Router Service
 * Core routing logic with automatic failover
 */
export class RouterService {
  private sessionStorage = getSessionStorage();
  private maxRetries = 1; // Only retry once as per requirements

  /**
   * Main routing method - handles provider selection and failover
   */
  async route(payload: RequestPayload, baseUrl: string): Promise<RouteResult> {
    const { sessionId, userId, data } = payload;

    try {
      // Step 1: Get or create session and select provider
      const { provider, isNewSession } = await this.selectProvider(sessionId, userId);
      
      logger.providerSelected(provider.name, sessionId, isNewSession);

      // Step 2: Attempt request with selected provider
      const startTime = Date.now();
      let result = await this.attemptRequest(provider, data, baseUrl, sessionId);

      // If successful, return immediately
      if (result.success) {
        const duration = Date.now() - startTime;
        logger.requestSuccess(provider.name, sessionId, duration);
        
        return {
          ...result,
          failoverOccurred: false,
        };
      }

      // Step 3: Handle failover if initial request failed
      logger.warn('Initial provider failed, attempting failover', {
        provider: provider.name,
        sessionId,
      });

      const failoverResult = await this.handleFailover(
        provider,
        data,
        baseUrl,
        sessionId
      );

      return failoverResult;

    } catch (error: any) {
      logger.error('Router service error', {
        sessionId,
        error: error.message,
      });

      return {
        success: false,
        error: error.message || 'Unknown error occurred',
        provider: 'unknown',
        failoverOccurred: false,
      };
    }
  }

  /**
   * Select provider based on session state
   */
  private async selectProvider(
    sessionId: string,
    userId: string
  ): Promise<{ provider: Provider; isNewSession: boolean }> {
    // Check if session exists
    const existingSession = await this.sessionStorage.getSession(sessionId);

    if (existingSession) {
      // Reuse existing provider
      const provider = getProviderByName(existingSession.provider);
      
      if (!provider) {
        throw new Error(`Provider ${existingSession.provider} not found in registry`);
      }

      return { provider, isNewSession: false };
    }

    // New session - select random provider
    const provider = getRandomProvider();

    // Save session
    const sessionData: SessionData = {
      sessionId,
      userId,
      provider: provider.name,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    await this.sessionStorage.saveSession(sessionData);

    return { provider, isNewSession: true };
  }

  /**
   * Attempt to make a request to a provider
   */
  private async attemptRequest(
    provider: Provider,
    data: string,
    baseUrl: string,
    sessionId: string
  ): Promise<RouteResult> {
    try {
      const response = await providerClient.makeRequest(provider, data, baseUrl);

      return {
        success: true,
        data: response,
        provider: provider.name,
        failoverOccurred: false,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        provider: provider.name,
        failoverOccurred: false,
      };
    }
  }

  /**
   * Handle failover to next available provider
   */
  private async handleFailover(
    failedProvider: Provider,
    data: string,
    baseUrl: string,
    sessionId: string
  ): Promise<RouteResult> {
    // Get next provider
    const nextProvider = getNextProvider(failedProvider.name);

    if (!nextProvider) {
      logger.error('No failover provider available', {
        failedProvider: failedProvider.name,
        sessionId,
      });

      return {
        success: false,
        error: 'All providers failed - no fallback available',
        provider: failedProvider.name,
        failoverOccurred: true,
        originalProvider: failedProvider.name,
      };
    }

    // Log failover event
    logger.failoverOccurred(
      sessionId,
      failedProvider.name,
      nextProvider.name,
      'Provider request failed'
    );

    // Update session with new provider
    await this.sessionStorage.updateSession(sessionId, nextProvider.name);

    // Attempt request with new provider
    try {
      const response = await providerClient.makeRequest(nextProvider, data, baseUrl);

      logger.info('Failover successful', {
        fromProvider: failedProvider.name,
        toProvider: nextProvider.name,
        sessionId,
      });

      return {
        success: true,
        data: response,
        provider: nextProvider.name,
        failoverOccurred: true,
        originalProvider: failedProvider.name,
      };
    } catch (error: any) {
      logger.error('Failover attempt failed', {
        provider: nextProvider.name,
        sessionId,
        error: error.message,
      });

      return {
        success: false,
        error: `Failover failed: ${error.message}`,
        provider: nextProvider.name,
        failoverOccurred: true,
        originalProvider: failedProvider.name,
      };
    }
  }
}

export const routerService = new RouterService();
