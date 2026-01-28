import axios, { AxiosRequestConfig } from 'axios';
import { Provider, ProviderResponse } from '../types';
import { logger } from './logger';

/**
 * Provider Client
 * Handles communication with provider APIs
 */
export class ProviderClient {
  /**
   * Make a request to a provider with proper authentication
   */
  async makeRequest(
    provider: Provider,
    data: string,
    baseUrl: string
  ): Promise<ProviderResponse> {
    const startTime = Date.now();

    try {
      const config = this.buildRequestConfig(provider);
      const url = this.buildUrl(provider, baseUrl);

      logger.debug('Making request to provider', {
        provider: provider.name,
        url,
      });

      const response = await axios.post(url, { data }, config);
      
      const duration = Date.now() - startTime;
      logger.debug('Provider response received', {
        provider: provider.name,
        duration: `${duration}ms`,
        status: response.status,
      });

      return response.data;
    } catch (error: any) {
      logger.providerError(provider.name, error);
      throw new Error(
        `Provider ${provider.name} failed: ${error.message || 'Unknown error'}`
      );
    }
  }

  /**
   * Build the complete URL for the provider
   */
  private buildUrl(provider: Provider, baseUrl: string): string {
    let url = `${baseUrl}${provider.url}`;

    // Add query parameter for query-based auth
    if (provider.authType === 'query') {
      url += `?key=${provider.apiKey}`;
    }

    return url;
  }

  /**
   * Build Axios request configuration with proper authentication
   */
  private buildRequestConfig(provider: Provider): AxiosRequestConfig {
    const config: AxiosRequestConfig = {
      headers: {},
      timeout: 5000, // 5 second timeout
    };

    switch (provider.authType) {
      case 'bearer':
        config.headers!['Authorization'] = `Bearer ${provider.apiKey}`;
        break;
      case 'api-key':
        config.headers!['x-api-key'] = provider.apiKey;
        break;
      case 'query':
        // Query params are added in buildUrl
        break;
    }

    return config;
  }

  /**
   * Health check for a provider
   */
  async healthCheck(provider: Provider, baseUrl: string): Promise<boolean> {
    try {
      const config = this.buildRequestConfig(provider);
      const url = this.buildUrl(provider, baseUrl);
      
      await axios.get(url, { ...config, timeout: 3000 });
      return true;
    } catch (error) {
      return false;
    }
  }
}

export const providerClient = new ProviderClient();
