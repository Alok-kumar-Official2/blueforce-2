// App configuration
import ENV from './env';

export const APP_CONFIG = {
  // App Information
  name: ENV.APP_NAME,
  version: ENV.APP_VERSION,
  
  // Navigation
  navigation: {
    initialRouteName: 'index',
    screenOptions: {
      headerShown: false,
      gestureEnabled: true,
    },
  },
  
  // Theme
  theme: {
    default: 'light',
    followSystem: true,
  },
  
  // Notifications
  notifications: {
    enabled: ENV.FEATURES.PUSH_NOTIFICATIONS,
    channels: {
      default: 'default',
      jobs: 'job-alerts',
      messages: 'messages',
    },
  },
  
  // Search
  search: {
    debounceDelay: 500,
    maxHistoryItems: 10,
    minQueryLength: 2,
  },
  
  // Pagination
  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },
  
  // Cache
  cache: {
    jobsListTTL: 5 * 60 * 1000, // 5 minutes
    userProfileTTL: 30 * 60 * 1000, // 30 minutes
    searchResultsTTL: 2 * 60 * 1000, // 2 minutes
  },
  
  // Validation
  validation: {
    password: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: false,
    },
    name: {
      minLength: 2,
      maxLength: 50,
    },
    phone: {
      minLength: 10,
      maxLength: 15,
    },
  },
  
  // File Upload
  upload: {
    maxFileSize: 5 * 1024 * 1024, // 5MB
    allowedTypes: ['image/jpeg', 'image/png', 'application/pdf'],
  },
  
  // Analytics
  analytics: ENV.ANALYTICS_CONFIG,
  
  // Error Reporting
  errorReporting: ENV.ERROR_REPORTING,
  
  // Feature Flags
  features: ENV.FEATURES,
};

export default APP_CONFIG;
