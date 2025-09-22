// API Interceptors for request/response handling
import { Alert } from 'react-native';
import { getToken, removeToken } from '../../utils/secureStore';

// Request interceptor to add auth token
export const addAuthToken = async (config) => {
  const token = await getToken();
  if (token) {
    config.headers = {
      ...config.headers,
      'Authorization': `Bearer ${token}`,
    };
  }
  return config;
};

// Response interceptor to handle errors
export const handleApiError = async (error, router = null) => {
  if (error.response?.status === 401) {
    // Token expired or invalid
    // NOTE: This interceptor is not used by our main API services
    // They use their own token expiration handlers
    // Only remove token here if this is used by legacy code
    await removeToken();

    // Show user-friendly message
    Alert.alert(
      'Session Expired',
      'Your session has expired. Please log in again.',
      [
        {
          text: 'Login',
          onPress: () => {
            if (router) {
              router.replace('/');
            }
          },
        },
      ]
    );

    return Promise.resolve({ error: 'Session expired' });
  }

  return Promise.reject(error);
};

// Generic API request wrapper with interceptors
export const apiRequest = async (url, options = {}) => {
  try {
    // Apply request interceptor
    const config = await addAuthToken({
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    const response = await fetch(url, config);
    
    if (!response.ok) {
      const error = new Error(`HTTP ${response.status}: ${response.statusText}`);
      error.response = response;
      throw error;
    }

    return response;
  } catch (error) {
    // Apply response interceptor
    return handleApiError(error);
  }
};

export default { addAuthToken, handleApiError, apiRequest };
