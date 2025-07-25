// Job Application API Service
import { API_BASE_URL } from '../../config/api';
import { getToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Helper function for authenticated API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = await getToken();

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || errorData.error || `HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json();
};

// Apply for a job
export const applyForJob = async (applicationData) => {
  try {
    const response = await apiRequest('/jobseeker/applications', {
      method: 'POST',
      body: JSON.stringify(applicationData),
    });
    return response;
  } catch (error) {
    throw error;
  }
};

// Get user's resume ID from the database
export const getUserResumeId = async () => {
  try {
    const response = await apiRequest('/jobseeker/profile/resume');
    return response;
  } catch (error) {
    throw error;
  }
};

// Get applied jobs with pagination and filters
export const getAppliedJobs = async (params = {}) => {
  try {
    const queryParams = new URLSearchParams({
      page: params.page || 1,
      limit: params.limit || 10,
      status: params.status || 'applied',
      ...params
    });

    const response = await apiRequest(`/jobseeker/applications?${queryParams}`);
    return response;
  } catch (error) {
    throw error;
  }
};

// Get specific application details
export const getApplicationDetails = async (applicationId) => {
  try {
    const response = await apiRequest(`/jobseeker/applications/${applicationId}`);
    return response;
  } catch (error) {
    throw error;
  }
};

// Update application (if needed for future features)
export const updateApplication = async (applicationId, updateData) => {
  try {
    const response = await apiRequest(`/jobseeker/applications/${applicationId}`, {
      method: 'PUT',
      body: JSON.stringify(updateData),
    });
    return response;
  } catch (error) {
    throw error;
  }
};

// Cancel/withdraw application (if needed for future features)
export const withdrawApplication = async (applicationId) => {
  try {
    const response = await apiRequest(`/jobseeker/applications/${applicationId}`, {
      method: 'DELETE',
    });
    return response;
  } catch (error) {
    throw error;
  }
};
