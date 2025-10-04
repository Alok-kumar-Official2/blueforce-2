// Centralized API Client
import { API_BASE_URL, SUPABASE_ANON_KEY } from '../../config/api';
import { getToken } from '../../utils/secureStore';

/**
 * Simple API client that matches your backend expectations:
 * - Bearer token authorization
 * - application/json content type
 * - No extra headers
 */
class ApiClient {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  /**
   * Get standard headers for authenticated requests
   */
  async getAuthHeaders() {
    const token = await getToken();

    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    // Match backend Supabase configuration exactly
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };

    // Backend expects Supabase anon key as apikey header
    if (SUPABASE_ANON_KEY) {
      headers['apikey'] = SUPABASE_ANON_KEY;
    }

    return headers;
  }

  /**
   * Get headers for public requests (no auth required)
   */
  getPublicHeaders() {
    const headers = {
      'Content-Type': 'application/json',
    };

    // Add Supabase anon key if available (required for Supabase backends)
    if (SUPABASE_ANON_KEY) {
      headers['apikey'] = SUPABASE_ANON_KEY;
    }

    return headers;
  }

  /**
   * Make authenticated API request
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = await this.getAuthHeaders();

    const config = {
      method: 'GET',
      headers,
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };

    const response = await fetch(url, config);

    return this.handleResponse(response, endpoint);
  }

  /**
   * Make public API request (no authentication)
   */
  async publicRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers = this.getPublicHeaders();

    const config = {
      method: 'GET',
      headers,
      ...options,
      headers: {
        ...headers,
        ...options.headers,
      },
    };

    const response = await fetch(url, config);
    return this.handleResponse(response, endpoint);
  }

  /**
   * Handle API response with context-aware error messages
   */
  async handleResponse(response, endpoint = '') {
    let data;

    try {
      data = await response.json();
    } catch (error) {
      console.warn(`apiClient - Failed to parse JSON response for ${endpoint}:`, error);
      data = { message: `HTTP ${response.status}: ${response.statusText}` };
    }

    if (!response.ok) {
      console.error(`apiClient - Error response for ${endpoint}:`, {
        status: response.status,
        statusText: response.statusText,
        data: data
      });

      // Handle specific error cases with context-aware messages
      if (response.status === 401) {
        throw new Error('Authentication failed. Please login again.');
      } else if (response.status === 403) {
        throw new Error('Access denied. You don\'t have permission for this action.');
      } else if (response.status === 404) {
        // Context-aware 404 messages for authentication endpoints
        if (endpoint.includes('login') || endpoint.includes('verify-otp') || endpoint.includes('register')) {
          throw new Error('User not found. Please check your phone number or register first.');
        } else {
          throw new Error('Resource not found.');
        }
      } else if (response.status >= 500) {
        const serverError = `Server error (${response.status}). Please try again later.`;
        console.error(`apiClient - ${serverError} Details:`, data);
        throw new Error(serverError);
      }

      // Use error message from API response
      const errorMessage = data.message || data.error || `Request failed with status ${response.status}`;
      throw new Error(errorMessage);
    }

    return data;
  }

  // Convenience methods
  async get(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'GET' });
  }

  async post(endpoint, data = null, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async put(endpoint, data = null, options = {}) {
    return this.request(endpoint, {
      ...options,
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  async delete(endpoint, options = {}) {
    return this.request(endpoint, { ...options, method: 'DELETE' });
  }

  // Form data methods for file uploads
  async postFormData(endpoint, formData, options = {}) {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const url = `${this.baseURL}${endpoint}`;
    const config = {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData,
      ...options,
    };

    const response = await fetch(url, config);
    return this.handleResponse(response, endpoint);
  }

  async putFormData(endpoint, formData, options = {}) {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const url = `${this.baseURL}${endpoint}`;
    const config = {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData - browser will set it with boundary
      },
      body: formData,
      ...options,
    };

    const response = await fetch(url, config);
    return this.handleResponse(response, endpoint);
  }

  // Public API convenience methods
  async publicGet(endpoint, options = {}) {
    return this.publicRequest(endpoint, { ...options, method: 'GET' });
  }

  async publicPost(endpoint, data = null, options = {}) {
    return this.publicRequest(endpoint, {
      ...options,
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
  }
}

// Export singleton instance
export const apiClient = new ApiClient();
export default apiClient;
