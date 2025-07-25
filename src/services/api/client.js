// utils/api.js

import { API_BASE_URL } from '../../config/api';
import { removeToken, saveToken } from '../auth/tokenManager';

const API_BASE = API_BASE_URL;

// Global token expiration handler - will be set by AuthContext
let tokenExpirationHandler = null;

export const setAuthTokenExpirationHandler = (handler) => {
  tokenExpirationHandler = handler;
};

// Helper function to handle API errors for authenticated endpoints only
// This should NOT be used for login/signup endpoints
export const handleApiResponse = async (response, isAuthenticatedEndpoint = true) => {
  if (response.status === 401 && isAuthenticatedEndpoint) {
    // Only treat 401 as token expiration for authenticated endpoints
    await removeToken();
    if (tokenExpirationHandler) {
      tokenExpirationHandler();
    } else {
      throw new Error('Session expired. Please log in again.');
    }
    return null;
  }

  const result = await response.json();
  if (!response.ok) {
    // Handle specific error messages from API
    if (response.status === 400) {
      throw new Error(result.message || result.error || 'Invalid request. Please check your input.');
    }
    if (response.status === 401 && !isAuthenticatedEndpoint) {
      throw new Error(result.message || result.error || 'Invalid credentials. Please try again.');
    }
    if (response.status === 422) {
      throw new Error(result.message || result.error || 'Validation failed. Please check your input.');
    }
    throw new Error(result.message || result.error || 'Request failed. Please try again.');
  }

  return result;
};

export const signup = async ({ name, phone, email, password, role }) => {
  const response = await fetch(`${API_BASE}/auth/jobseeker/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, phone, email, password, role }),
  });

  // Handle signup-specific errors (don't treat as token expiration)
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    if (response.status === 400) {
      throw new Error(errorData.message || errorData.error || 'Invalid registration data. Please check your information.');
    } else if (response.status === 409) {
      throw new Error(errorData.message || errorData.error || 'Email already exists. Please use a different email.');
    } else if (response.status === 422) {
      throw new Error(errorData.message || errorData.error || 'Validation failed. Please check your input.');
    } else {
      throw new Error(errorData.message || errorData.error || 'Registration failed. Please try again.');
    }
  }

  const result = await response.json();

  if (result.token) {
    await saveToken(result.token);
  }

  return result;
};

export const login = async ({ email, password }) => {
  const response = await fetch(`${API_BASE}/auth/jobseeker/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  // Handle login-specific errors (don't treat as token expiration)
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    if (response.status === 401) {
      // 401 during login = invalid credentials, NOT token expiration
      throw new Error(errorData.message || errorData.error || 'Invalid email or password. Please try again.');
    } else if (response.status === 400) {
      throw new Error(errorData.message || errorData.error || 'Please check your email and password.');
    } else if (response.status === 422) {
      throw new Error(errorData.message || errorData.error || 'Invalid input. Please check your credentials.');
    } else {
      throw new Error(errorData.message || errorData.error || 'Login failed. Please try again.');
    }
  }

  const result = await response.json();

  if (result.token) {
    await saveToken(result.token);
  }

  return result;
};

// Employer Authentication Functions
export const employerLogin = async ({ email, password }) => {
  const response = await fetch(`${API_BASE}/auth/organization/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  // Handle login-specific errors (don't treat as token expiration)
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    if (response.status === 401) {
      // 401 during login = invalid credentials, NOT token expiration
      throw new Error(errorData.message || errorData.error || 'Invalid email or password. Please try again.');
    } else if (response.status === 400) {
      throw new Error(errorData.message || errorData.error || 'Please check your email and password.');
    } else if (response.status === 422) {
      throw new Error(errorData.message || errorData.error || 'Invalid input. Please check your credentials.');
    } else {
      throw new Error(errorData.message || errorData.error || 'Login failed. Please try again.');
    }
  }

  const result = await response.json();

  if (result.token) {
    await saveToken(result.token);
  }

  return result;
};

export const employerSignup = async (userData) => {
  const response = await fetch(`${API_BASE}/auth/organization/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });

  // Handle signup-specific errors (don't treat as token expiration)
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));

    if (response.status === 400) {
      throw new Error(errorData.message || errorData.error || 'Invalid registration data. Please check your information.');
    } else if (response.status === 409) {
      throw new Error(errorData.message || errorData.error || 'Email already exists. Please use a different email.');
    } else if (response.status === 422) {
      throw new Error(errorData.message || errorData.error || 'Validation failed. Please check your input.');
    } else {
      throw new Error(errorData.message || errorData.error || 'Registration failed. Please try again.');
    }
  }

  const result = await response.json();

  if (result.token) {
    await saveToken(result.token);
  }

  return result;
};


