// Production-ready logging utility

const LOG_LEVELS = {
  ERROR: 0,
  WARN: 1,
  INFO: 2,
  DEBUG: 3,
};

const IS_DEVELOPMENT = __DEV__;
const CURRENT_LOG_LEVEL = IS_DEVELOPMENT ? LOG_LEVELS.DEBUG : LOG_LEVELS.ERROR;
const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

class Logger {
  constructor() {
    this.isDevelopment = IS_DEVELOPMENT;
    this.isProduction = !IS_DEVELOPMENT;
  }

  // Error logging - always enabled
  error(message, ...args) {
    if (CURRENT_LOG_LEVEL >= LOG_LEVELS.ERROR) {
      console.error(`[ERROR] ${message}`, ...args);
      
      // In production, send to error tracking service
      if (this.isProduction && SENTRY_DSN) {
        this.sendToErrorService('error', message, args);
      }
    }
  }

  // Warning logging - enabled in development and staging
  warn(message, ...args) {
    if (CURRENT_LOG_LEVEL >= LOG_LEVELS.WARN) {
      console.warn(`[WARN] ${message}`, ...args);
      
      if (this.isProduction && SENTRY_DSN) {
        this.sendToErrorService('warning', message, args);
      }
    }
  }

  // Info logging - enabled in development
  info(message, ...args) {
    if (CURRENT_LOG_LEVEL >= LOG_LEVELS.INFO) {
      console.log(`[INFO] ${message}`, ...args);
    }
  }

  // Debug logging - only in development
  debug(message, ...args) {
    if (CURRENT_LOG_LEVEL >= LOG_LEVELS.DEBUG) {
      console.log(`[DEBUG] ${message}`, ...args);
    }
  }

  // API logging
  apiRequest(method, url, data = null) {
    this.debug(`API Request: ${method} ${url}`, data);
  }

  apiResponse(method, url, status, data = null) {
    if (status >= 400) {
      this.error(`API Error: ${method} ${url} - Status: ${status}`, data);
    } else {
      this.debug(`API Response: ${method} ${url} - Status: ${status}`, data);
    }
  }

  // User action logging
  userAction(action, data = null) {
    this.info(`User Action: ${action}`, data);
  }

  // Performance logging
  performance(label, duration) {
    this.debug(`Performance: ${label} took ${duration}ms`);
  }

  // Send to external error tracking service
  sendToErrorService(level, message, args) {
    try {
      // This would integrate with Sentry, LogRocket, etc.
      // For now, just a placeholder
      if (SENTRY_DSN) {
        // Sentry.captureMessage(message, level);
      }
    } catch (error) {
      // Fail silently to avoid logging loops
    }
  }

  // Create a timer for performance measurement
  time(label) {
    if (this.isDevelopment) {
      console.time(label);
    }
  }

  timeEnd(label) {
    if (this.isDevelopment) {
      console.timeEnd(label);
    }
  }

  // Group related logs
  group(label) {
    if (this.isDevelopment) {
      console.group(label);
    }
  }

  groupEnd() {
    if (this.isDevelopment) {
      console.groupEnd();
    }
  }
}

// Create singleton instance
const logger = new Logger();

// Export both the instance and individual methods for convenience
export default logger;

export const {
  error,
  warn,
  info,
  debug,
  apiRequest,
  apiResponse,
  userAction,
  performance,
  time,
  timeEnd,
  group,
  groupEnd,
} = logger;
