import { API_BASE_URL } from '../../config/api';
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

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (parseError) {
      errorData = {};
    }

    // Create a more descriptive error message
    const errorMessage = errorData.message ||
                        errorData.error ||
                        errorData.details ||
                        `HTTP ${response.status}: ${response.statusText}`;

    throw new Error(errorMessage);
  }

  return response.json();
};

// Get all applications for employer with filters
export const getEmployerApplications = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 10,
      status: params.status || 'applied',
      ...(params.job_id && { job_id: params.job_id }),
      ...params
    });

    const response = await apiRequest(`/employer/applications?${queryParams}`);
    return response;
  } catch (error) {
    console.error('Error fetching employer applications:', error);
    throw error;
  }
};

// Get specific application details by ID
export const getApplicationById = async (applicationId) => {
  try {
    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const response = await apiRequest(`/employer/applications/${applicationId}`);
    return response;
  } catch (error) {
    console.error('Error fetching application details:', error);
    throw error;
  }
};

// Update application status
export const updateApplicationStatus = async (applicationId, status) => {
  try {
    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    if (!status) {
      throw new Error('Status is required');
    }

    const response = await apiRequest(`/employer/applications/${applicationId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    return response;
  } catch (error) {
    console.error('Error updating application status:', error);
    throw error;
  }
};

export default {
  getEmployerApplications,
  getApplicationById,
  updateApplicationStatus,
};
