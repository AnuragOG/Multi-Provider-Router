import { Provider } from '../types';

/**
 * Provider Registry Configuration
 * Defines all available providers with their authentication and stability settings
 */
export const PROVIDERS: Provider[] = [
  {
    name: 'Provider A',
    url: '/api/mock/a',
    authType: 'bearer',
    apiKey: process.env.PROVIDER_A_KEY || 'test-key-provider-a',
    priority: 1,
    isStable: false, // Unstable - primary provider
  },
  {
    name: 'Provider B',
    url: '/api/mock/b',
    authType: 'api-key',
    apiKey: process.env.PROVIDER_B_KEY || 'test-key-provider-b',
    priority: 2,
    isStable: true, // Stable backup
  },
  {
    name: 'Provider C',
    url: '/api/mock/c',
    authType: 'query',
    apiKey: process.env.PROVIDER_C_KEY || 'test-key-provider-c',
    priority: 3,
    isStable: true, // Always available fallback
  },
];

/**
 * Get a provider by name
 */
export const getProviderByName = (name: string): Provider | undefined => {
  return PROVIDERS.find((p) => p.name === name);
};

/**
 * Get next available provider for failover
 */
export const getNextProvider = (currentProviderName: string): Provider | null => {
  const currentIndex = PROVIDERS.findIndex((p) => p.name === currentProviderName);
  
  if (currentIndex === -1 || currentIndex === PROVIDERS.length - 1) {
    return null; // No next provider available
  }
  
  return PROVIDERS[currentIndex + 1];
};

/**
 * Get a random provider (used for new sessions)
 */
export const getRandomProvider = (): Provider => {
  const randomIndex = Math.floor(Math.random() * PROVIDERS.length);
  return PROVIDERS[randomIndex];
};

/**
 * Get the primary provider (lowest priority number)
 */
export const getPrimaryProvider = (): Provider => {
  return PROVIDERS[0];
};
