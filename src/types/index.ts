export interface Provider {
  name: string;
  url: string;
  authType: 'bearer' | 'api-key' | 'query';
  apiKey: string;
  priority: number;
  isStable: boolean;
}

export interface RequestPayload {
  userId: string;
  sessionId: string;
  data: string;
}

export interface ProviderResponse {
  provider: string;
  result: string;
  timestamp?: string;
}

export interface SessionData {
  sessionId: string;
  userId: string;
  provider: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface FailoverLog {
  sessionId: string;
  fromProvider: string;
  toProvider: string;
  reason: string;
  timestamp: Date;
}

export interface RouteResult {
  success: boolean;
  data?: ProviderResponse;
  error?: string;
  provider: string;
  failoverOccurred: boolean;
  originalProvider?: string;
}
