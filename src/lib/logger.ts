/**
 * Logger Utility
 * Provides structured logging for the application
 */

export enum LogLevel {
  INFO = 'INFO',
  WARN = 'WARN',
  ERROR = 'ERROR',
  DEBUG = 'DEBUG',
}

interface LogContext {
  [key: string]: any;
}

class Logger {
  private formatLog(level: LogLevel, message: string, context?: LogContext): string {
    const timestamp = new Date().toISOString();
    const contextStr = context ? ` | ${JSON.stringify(context)}` : '';
    return `[${timestamp}] [${level}] ${message}${contextStr}`;
  }

  info(message: string, context?: LogContext): void {
    console.log(this.formatLog(LogLevel.INFO, message, context));
  }

  warn(message: string, context?: LogContext): void {
    console.warn(this.formatLog(LogLevel.WARN, message, context));
  }

  error(message: string, context?: LogContext): void {
    console.error(this.formatLog(LogLevel.ERROR, message, context));
  }

  debug(message: string, context?: LogContext): void {
    if (process.env.NODE_ENV === 'development') {
      console.debug(this.formatLog(LogLevel.DEBUG, message, context));
    }
  }

  // Specific logging methods for common events
  providerSelected(provider: string, sessionId: string, isNew: boolean): void {
    this.info('Provider selected', {
      provider,
      sessionId,
      newSession: isNew,
    });
  }

  failoverOccurred(
    sessionId: string,
    fromProvider: string,
    toProvider: string,
    reason: string
  ): void {
    this.warn('Failover occurred', {
      sessionId,
      fromProvider,
      toProvider,
      reason,
    });
  }

  providerError(provider: string, error: any): void {
    this.error('Provider request failed', {
      provider,
      error: error.message || String(error),
    });
  }

  requestSuccess(provider: string, sessionId: string, duration: number): void {
    this.info('Request successful', {
      provider,
      sessionId,
      duration: `${duration}ms`,
    });
  }
}

export const logger = new Logger();
