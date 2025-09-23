// Employer Job API Services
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

    // Handle token expiration
    if (response.status === 401) {
      // Import the auth context handler dynamically to avoid circular imports
      const { handleTokenExpiration } = await import('../../contexts/AuthContext');
      if (handleTokenExpiration) {
        handleTokenExpiration();
      }
      throw new Error('Session expired. Please login again.');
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

// Create a new job post
export const createJob = async (jobData) => {
  try {
    const response = await apiRequest('/employer/jobs', {
      method: 'POST',
      body: JSON.stringify(jobData),
    });

    return response;
  } catch (error) {
    console.error('Error creating job:', error);
    throw error;
  }
};

// Get all jobs for the employer with pagination
export const getEmployerJobs = async (page = 1, limit = 10) => {
  try {
    const response = await apiRequest(`/employer/jobs?page=${page}&limit=${limit}`);
    return response;
  } catch (error) {
    console.error('Error fetching employer jobs:', error);
    throw error;
  }
};

// Get a specific job by ID
export const getJobById = async (jobId) => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    console.log(`Fetching job details for ID: ${jobId}`);
    
    const response = await apiRequest(`/employer/jobs/${jobId}`);

    console.log('Job details fetched successfully:', response);
    return response;
  } catch (error) {
    console.error('Error fetching job details:', error);
    throw error;
  }
};

// Update an existing job
export const updateJob = async (jobId, jobData) => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    const response = await apiRequest(`/employer/jobs/${jobId}`, {
      method: 'PUT',
      body: JSON.stringify(jobData),
    });

    return response;
  } catch (error) {
    console.error('Error updating job:', error);
    throw error;
  }
};

// Delete a job
export const deleteJob = async (jobId) => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    console.log(`Deleting job with ID: ${jobId}`);
    
    const response = await apiRequest(`/employer/jobs/${jobId}`, {
      method: 'DELETE',
    });

    console.log('Job deleted successfully:', response);
    return response;
  } catch (error) {
    console.error('Error deleting job:', error);
    throw error;
  }
};

// Get job applications for a specific job
export const getJobApplications = async (jobId, page = 1, limit = 10) => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    const response = await apiRequest(`/employer/jobs/${jobId}/applications?page=${page}&limit=${limit}`);
    return response;
  } catch (error) {
    console.error('Error fetching job applications:', error);
    throw error;
  }
};

// Duplicate a job (create a copy)
export const duplicateJob = async (jobId) => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // First get the job details
    const jobDetails = await getJobById(jobId);
    
    // Remove fields that shouldn't be duplicated
    const { id, created_at, updated_at, applications, ...jobData } = jobDetails;
    
    // Add "Copy" to the title to distinguish it
    jobData.title = `${jobData.title} (Copy)`;
    
    // Create the new job
    return await createJob(jobData);
  } catch (error) {
    console.error('Error duplicating job:', error);
    throw error;
  }
};

export default {
  createJob,
  getEmployerJobs,
  getJobById,
  updateJob,
  deleteJob,
  getJobApplications,
  duplicateJob,
};
