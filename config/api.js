// API configuration
import ENV from './env';

export const API_CONFIG = {
  baseURL: ENV.API_BASE_URL,
  timeout: ENV.API_TIMEOUT,
  
  // Default headers
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  
  // Retry configuration
  retry: {
    attempts: 3,
    delay: 1000, // 1 second
    backoff: 2, // Exponential backoff multiplier
  },
  
  // Cache configuration
  cache: {
    enabled: true,
    ttl: 5 * 60 * 1000, // 5 minutes
  },
};

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/jobseeker/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    PROFILE: '/auth/profile',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  
  // Jobs
  JOBS: {
    LIST: '/jobs',
    SEARCH: '/jobs/search',
    DETAILS: (id) => `/jobs/${id}`,
    APPLY: (id) => `/jobs/${id}/apply`,
    APPLICATIONS: '/jobs/applications',
    FAVORITES: '/jobs/favorites',
  },
  
  // User
  USER: {
    PROFILE: '/user/profile',
    UPDATE_PROFILE: '/user/profile',
    PREFERENCES: '/user/preferences',
    CHANGE_PASSWORD: '/user/change-password',
    DELETE_ACCOUNT: '/user/delete',
  },
  
  // Organizations
  ORGANIZATIONS: {
    LIST: '/organizations',
    DETAILS: (id) => `/organizations/${id}`,
    JOBS: (id) => `/organizations/${id}/jobs`,
  },
  
  // Locations
  LOCATIONS: {
    SEARCH: '/locations/search',
    CITIES: '/locations/cities',
    REGIONS: '/locations/regions',
  },
  
  // Categories
  CATEGORIES: {
    LIST: '/categories',
    JOBS: (id) => `/categories/${id}/jobs`,
  },
};

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
  GATEWAY_TIMEOUT: 504,
};

export default {
  API_CONFIG,
  API_ENDPOINTS,
  HTTP_STATUS,
};
