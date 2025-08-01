// API Configuration - Direct environment variable access
// This avoids complex import paths that might cause Metro bundler issues

const isDevelopment = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';

// Direct API configuration without complex imports
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || (isDevelopment
  ? 'https://devapi.blueforce.app'
  : 'https://api.blueforce.app');

export const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000', 10);

// Supabase configuration
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// Google OAuth configuration
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
export const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
export const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
export const GOOGLE_CLIENT_SECRET = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_SECRET;

// App configuration
export const APP_NAME = process.env.EXPO_PUBLIC_APP_NAME || 'Blueforce';
export const APP_VERSION = process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0';

// Feature flags
export const ENABLE_GOOGLE_SIGNIN = process.env.EXPO_PUBLIC_ENABLE_GOOGLE_SIGNIN === 'true';
export const ENABLE_PUSH_NOTIFICATIONS = process.env.EXPO_PUBLIC_ENABLE_PUSH_NOTIFICATIONS === 'true';
export const ENABLE_ANALYTICS = process.env.EXPO_PUBLIC_ENABLE_ANALYTICS === 'true';
export const DEBUG_MODE = process.env.EXPO_PUBLIC_DEBUG_MODE === 'true' || isDevelopment;

// Analytics & Monitoring
export const ANALYTICS_TRACKING_ID = process.env.EXPO_PUBLIC_ANALYTICS_TRACKING_ID;
export const SENTRY_DSN = process.env.EXPO_PUBLIC_SENTRY_DSN;

// Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_PROFILE: 'user_profile',
  USER_PREFERENCES: 'user_preferences',
  SEARCH_HISTORY: 'search_history',
  THEME_PREFERENCE: 'theme_preference',
};

// Environment flags
export const IS_DEVELOPMENT = isDevelopment;
export const IS_PRODUCTION = !isDevelopment;
