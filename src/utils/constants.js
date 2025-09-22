// Application constants
import { API_BASE_URL, APP_NAME, APP_VERSION } from '../config/api';

export const APP_CONFIG = {
  name: APP_NAME,
  version: APP_VERSION,
  apiBaseUrl: API_BASE_URL,
};

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_TYPE: 'user_type',
  USER_PROFILE: 'user_profile',
  USER_PREFERENCES: 'user_preferences',
  SEARCH_HISTORY: 'search_history',
};

export const USER_ROLES = {
  JOBSEEKER: 'jobseeker',
  EMPLOYER: 'employer',
};

export const EMPLOYMENT_TYPES = {
  FULL_TIME: 'full_time',
  PART_TIME: 'part_time',
  CONTRACT: 'contract',
  FREELANCE: 'freelance',
  INTERNSHIP: 'internship',
};

export const JOB_STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  DRAFT: 'draft',
  EXPIRED: 'expired',
};

export const APPLICATION_STATUS = {
  PENDING: 'pending',
  REVIEWED: 'reviewed',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
};

export const SCREEN_NAMES = {
  HOME: 'Home',
  SEARCH: 'Search',
  JOBS: 'Jobs',
  PROFILE: 'Profile',
  LOGIN: 'Login',
  REGISTER: 'Register',
  JOB_DETAILS: 'JobDetails',
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  SERVER_ERROR: 'Server error. Please try again later.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  UNKNOWN_ERROR: 'An unexpected error occurred.',
  USER_NOT_FOUND: 'User not found. Please check your phone number or register first.',
};

export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in!',
  LOGOUT_SUCCESS: 'Successfully logged out!',
  REGISTRATION_SUCCESS: 'Account created successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  APPLICATION_SUBMITTED: 'Application submitted successfully!',
};

export default {
  APP_CONFIG,
  STORAGE_KEYS,
  USER_ROLES,
  EMPLOYMENT_TYPES,
  JOB_STATUS,
  APPLICATION_STATUS,
  SCREEN_NAMES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
};
