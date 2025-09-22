/**
 * UNIFIED API CONFIGURATION
 * Single source of truth for all API settings
 * All services MUST import from this file only
 */

const isDevelopment = typeof __DEV__ !== 'undefined' ? __DEV__ : process.env.NODE_ENV !== 'production';

// MAIN API CONFIGURATION
export const API_BASE_URL = process.env.EXPO_PUBLIC_API_BASE_URL || 'https://devapi.blueforce.app';
export const API_TIMEOUT = parseInt(process.env.EXPO_PUBLIC_API_TIMEOUT || '30000', 10);

// Supabase configuration
export const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
export const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

// App configuration
export const APP_NAME = process.env.EXPO_PUBLIC_APP_NAME || 'Blueforce';
export const APP_VERSION = process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0';

// Feature flags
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

// Console log for debugging (only in development)
if (isDevelopment) {
  console.log('🔧 API Configuration Loaded:', {
    baseURL: API_BASE_URL,
    timeout: API_TIMEOUT,
    environment: isDevelopment ? 'development' : 'production'
  });
}
