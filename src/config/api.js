// API Configuration
// Centralized configuration for API endpoints and settings

// Base URL for all API calls
export const API_BASE_URL = 'https://devapi.blueforce.app';

// API Endpoints
export const API_ENDPOINTS = {
  // Authentication
  LOGIN: '/auth/login',
  SIGNUP: '/auth/signup',
  LOGOUT: '/auth/logout',
  REFRESH_TOKEN: '/auth/refresh',
  
  // Profile
  JOBSEEKER_PROFILE: '/jobseeker/profile',
  EMPLOYER_PROFILE: '/employer/profile',
  
  // Jobs
  JOBS: '/jobs',
  JOB_APPLICATIONS: '/job-applications',
  
  // Other endpoints can be added here
};

// API Configuration
export const API_CONFIG = {
  timeout: 30000, // 30 seconds
  headers: {
    'Content-Type': 'application/json',
  },
};

// Helper function to build full URL
export const buildApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};

// Helper function to get headers with auth token
export const getAuthHeaders = (token) => {
  return {
    ...API_CONFIG.headers,
    ...(token && { 'Authorization': `Bearer ${token}` }),
  };
};
