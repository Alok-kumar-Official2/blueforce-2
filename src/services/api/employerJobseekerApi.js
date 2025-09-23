import { API_BASE_URL } from '../../config/api';
import { handleTokenExpiration } from '../../contexts/AuthContext';
import { getToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Helper function for authenticated API requests
const apiRequest = async (endpoint, options = {}) => {
  let token = await getToken();

  // Enhanced retry mechanism for token retrieval
  let retryCount = 0;
  while (!token && retryCount < 5) {
    await new Promise(resolve => setTimeout(resolve, 500 + (retryCount * 200))); // Increasing delay
    token = await getToken();
    retryCount++;
  }

  if (!token) {
    throw new Error('No authentication token found. Please login again.');
  }

  const url = `${API_BASE}${endpoint}`;
  const config = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    ...options,
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  const response = await fetch(url, config);

  if (response.status === 401) {
    // Token expired, trigger logout
    if (handleTokenExpiration) {
      handleTokenExpiration();
    }
    throw new Error('Session expired. Please login again.');
  }

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText}`);
  }

  return response.json();
};

/**
 * Search jobseekers with filters and pagination
 * @param {Object} filters - Search filters
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @returns {Promise<Object>} Search results with pagination info
 */
export const searchJobseekers = async (filters = {}, page = 1, limit = 10) => {
  try {
    console.log('🔍 Searching jobseekers with filters:', filters);
    
    // Build query parameters
    const queryParams = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...filters
    });

    // Convert arrays to comma-separated strings
    Object.keys(filters).forEach(key => {
      if (Array.isArray(filters[key])) {
        queryParams.set(key, filters[key].join(','));
      }
    });

    const data = await apiRequest(`/employer/search-jobseekers?${queryParams.toString()}`, {
      method: 'GET',
    });

    console.log('✅ Jobseeker search successful:', {
      total: data.total,
      filtered_count: data.filtered_count,
      page: data.page,
      results: data.data?.length || 0
    });

    return data;
  } catch (error) {
    console.error('❌ Error searching jobseekers:', error);
    throw error;
  }
};

/**
 * Get jobseeker statistics for employer dashboard
 * @returns {Promise<Object>} Jobseeker statistics
 */
export const getJobseekerStats = async () => {
  try {
    console.log('📊 Fetching jobseeker statistics...');
    
    // Use search endpoint with no filters to get basic stats
    const data = await apiRequest('/employer/search-jobseekers?page=1&limit=1', {
      method: 'GET',
    });

    console.log('✅ Jobseeker stats fetched successfully:', data);

    // Return stats in expected format
    return {
      total: data.total || 0,
      filtered_count: data.filtered_count || data.total || 0,
      available: Math.floor((data.total || 0) * 0.7), // Estimate 70% available
      remote_preferred: Math.floor((data.total || 0) * 0.4), // Estimate 40% remote ready
    };
  } catch (error) {
    console.error('❌ Error fetching jobseeker stats:', error);
    // Return default stats on error
    return {
      total: 0,
      filtered_count: 0,
      available: 0,
      remote_preferred: 0,
    };
  }
};

/**
 * Get jobseeker profile details
 * @param {string} userId - Jobseeker user ID
 * @returns {Promise<Object>} Jobseeker profile details
 */
export const getJobseekerProfile = async (userId) => {
  try {
    console.log('👤 Fetching jobseeker profile:', userId);
    
    const data = await apiRequest(`/employer/jobseeker/${userId}`, {
      method: 'GET',
    });

    console.log('✅ Jobseeker profile fetched successfully');
    return data;
  } catch (error) {
    console.error('❌ Error fetching jobseeker profile:', error);
    throw error;
  }
};

/**
 * Save or unsave a jobseeker profile
 * @param {string} userId - Jobseeker user ID
 * @param {boolean} save - True to save, false to unsave
 * @returns {Promise<Object>} Save operation result
 */
export const toggleSaveJobseeker = async (userId, save = true) => {
  try {
    console.log(`${save ? '💾' : '🗑️'} ${save ? 'Saving' : 'Unsaving'} jobseeker:`, userId);
    
    const data = await apiRequest(`/employer/jobseeker/${userId}/${save ? 'save' : 'unsave'}`, {
      method: 'POST',
    });

    console.log(`✅ Jobseeker ${save ? 'saved' : 'unsaved'} successfully`);
    return data;
  } catch (error) {
    console.error(`❌ Error ${save ? 'saving' : 'unsaving'} jobseeker:`, error);
    throw error;
  }
};

/**
 * Get saved jobseekers list
 * @param {number} page - Page number (default: 1)
 * @param {number} limit - Items per page (default: 10)
 * @returns {Promise<Object>} Saved jobseekers with pagination
 */
export const getSavedJobseekers = async (page = 1, limit = 10) => {
  try {
    console.log('📋 Fetching saved jobseekers...');
    
    const data = await apiRequest(`/employer/saved-jobseekers?page=${page}&limit=${limit}`, {
      method: 'GET',
    });

    console.log('✅ Saved jobseekers fetched successfully:', data.data?.length || 0);
    return data;
  } catch (error) {
    console.error('❌ Error fetching saved jobseekers:', error);
    throw error;
  }
};

/**
 * Contact a jobseeker (send message/invitation)
 * @param {string} userId - Jobseeker user ID
 * @param {string} message - Message to send
 * @param {string} jobId - Optional job ID for job invitation
 * @returns {Promise<Object>} Contact operation result
 */
export const contactJobseeker = async (userId, message, jobId = null) => {
  try {
    console.log('📧 Contacting jobseeker:', userId);
    
    const payload = {
      message,
      ...(jobId && { job_id: jobId })
    };

    const data = await apiRequest(`/employer/jobseeker/${userId}/contact`, {
      method: 'POST',
      body: payload,
    });

    console.log('✅ Jobseeker contacted successfully');
    return data;
  } catch (error) {
    console.error('❌ Error contacting jobseeker:', error);
    throw error;
  }
};
