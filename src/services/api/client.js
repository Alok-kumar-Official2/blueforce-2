// utils/api.js

import { API_BASE_URL } from '../../config/api';
import { removeToken } from '../../utils/secureStore';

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
    // DON'T remove token immediately - let the expiration handler decide
    if (tokenExpirationHandler) {
      tokenExpirationHandler();
    } else {
      // Only remove token if no handler is set
      await removeToken();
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

// Note: Jobseeker authentication now uses OTP-based login
// See /src/services/auth/otpAuthService.js for new authentication methods

// Old login function removed - now using OTP authentication

// Employer Authentication Functions
// export const employerLogin = async ({ email, password }) => {
//   const response = await fetch(`${API_BASE}/auth/organization/login`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify({ 
//         "mobile": email,
//         "password": password }
//       ),
//   });

//   // Handle login-specific errors (don't treat as token expiration)
//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}));

//     // Use the message field from backend
//     const backendMessage = errorData.message || 'Login failed. Please try again.';
//     throw new Error(backendMessage);
//   }

//   const result = await response.json();

//   if (result.token) {
//     await saveToken(result.token);
//   }

//   return result;
// };

// export const employerSignup = async (userData) => {
//   const response = await fetch(`${API_BASE}/auth/organization/register`, {
//     method: 'POST',
//     headers: { 'Content-Type': 'application/json' },
//     body: JSON.stringify(userData),
//   });

//   // Handle signup-specific errors (don't treat as token expiration)
//   if (!response.ok) {
//     const errorData = await response.json().catch(() => ({}));

//     if (response.status === 400) {
//       throw new Error(errorData.message || errorData.error || 'Invalid registration data. Please check your information.');
//     } else if (response.status === 409) {
//       throw new Error(errorData.message || errorData.error || 'Email already exists. Please use a different email.');
//     } else if (response.status === 422) {
//       throw new Error(errorData.message || errorData.error || 'Validation failed. Please check your input.');
//     } else {
//       throw new Error(errorData.message || errorData.error || 'Registration failed. Please try again.');
//     }
//   }

//   const result = await response.json();

//   if (result.token) {
//     await saveToken(result.token);
//   }

//   return result;
// };


