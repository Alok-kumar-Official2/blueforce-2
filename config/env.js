// Environment configuration
const isDevelopment = __DEV__;
const isProduction = !__DEV__;

export const ENV = {
  // Environment flags
  isDevelopment,
  isProduction,
  
  // API Configuration
  API_BASE_URL: isDevelopment 
    ? 'https://devapi.blueforce.app' 
    : 'https://api.blueforce.app',
  
  API_TIMEOUT: 30000, // 30 seconds
  
  // App Configuration
  APP_NAME: 'Blueforce',
  APP_VERSION: '1.0.0',
  
  // Feature Flags
  FEATURES: {
    GOOGLE_SIGNIN: true,
    PUSH_NOTIFICATIONS: true,
    ANALYTICS: isProduction,
    DEBUG_MODE: isDevelopment,
  },
  
  // Storage Keys
  STORAGE_KEYS: {
    AUTH_TOKEN: 'auth_token',
    USER_PROFILE: 'user_profile',
    USER_PREFERENCES: 'user_preferences',
    SEARCH_HISTORY: 'search_history',
    THEME_PREFERENCE: 'theme_preference',
  },
  
  // External Services
  GOOGLE_SIGNIN_CONFIG: {
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
    iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
  },
  
  // Analytics
  ANALYTICS_CONFIG: {
    enabled: isProduction,
    trackingId: process.env.EXPO_PUBLIC_ANALYTICS_TRACKING_ID,
  },
  
  // Error Reporting
  ERROR_REPORTING: {
    enabled: isProduction,
    dsn: process.env.EXPO_PUBLIC_SENTRY_DSN,
  },
};

export default ENV;
