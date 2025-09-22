// Job Application API Service
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { apiClient } from './apiClient';

// Note: Using centralized apiClient instead of custom apiRequest helper

// Apply for a job
export const applyForJob = async (jobId, coverLetter = '') => {
  try {
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // Handle jobId if it's an object
    const validJobId = typeof jobId === 'object' ? (jobId.id || jobId._id || jobId.jobId) : jobId;

    if (!validJobId) {
      throw new Error('Invalid job ID format');
    }

    const payload = {
      jobId: validJobId.toString()
    };

    const response = await apiClient.post(API_ENDPOINTS.WORKER_JOB_APPLICATION, payload);
    return response;
  } catch (error) {
    // Handle specific error responses as per API spec
    if (error.response?.status === 400) {
      const errorData = error.response?.data;
      if (errorData?.message === "Job ID is required") {
        throw new Error('Job ID is required');
      } else if (errorData?.message === "Already applied to this job") {
        throw new Error('Already applied to this job');
      }
    } else if (error.response?.status === 401) {
      throw new Error('Unauthorized');
    } else if (error.response?.status === 500) {
      const errorData = error.response?.data;
      if (errorData?.message === "Failed to submit application") {
        throw new Error(errorData.message);
      } else {
        throw new Error('Error submitting application');
      }
    }

    // Fallback error handling
    if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('409')) {
      throw new Error('You have already applied for this job.');
    } else if (error.message.includes('404')) {
      throw new Error('Job not found. It may have been removed or expired.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw new Error('Failed to submit application. Please try again.');
  }
};

// Get user's resume ID from the database
export const getUserResumeId = async () => {
  return await apiClient.get(API_ENDPOINTS.WORKER_RESUME);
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

    const response = await apiClient.get(`${API_ENDPOINTS.WORKER_JOB_APPLICATION}?${queryParams}`);
    
    // The new API returns an array directly, not wrapped in success/data object
    if (Array.isArray(response.data)) {
      return {
        success: true,
        data: response.data,
        pagination: {
          // Calculate pagination info from response if not provided
          total: response.data.length,
          page: parseInt(params.page) || 1,
          limit: parseInt(params.limit) || 10,
          totalPages: Math.ceil(response.data.length / (parseInt(params.limit) || 10))
        }
      };
    }
    
    return response;
  } catch (error) {
    // Handle specific error responses as per API spec
    if (error.response?.status === 401) {
      throw new Error('Unauthorized');
    } else if (error.response?.status === 500) {
      throw new Error('Failed to retrieve applications');
    }

    // Return empty result for not found errors
    if (error.message.includes('404') || error.message.includes('not found')) {
      return {
        success: true,
        data: [],
        pagination: {
          total: 0,
          page: 1,
          limit: 10,
          totalPages: 0
        }
      };
    }

    throw error;
  }
};

// Get specific application details
export const getApplicationDetails = async (applicationId) => {
  try {
    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const response = await apiClient.get(`${API_ENDPOINTS.WORKER_JOB_APPLICATION}/${applicationId}`);
    return response;
  } catch (error) {
    // Handle specific error responses as per API spec
    if (error.response?.status === 400) {
      throw new Error('Application ID is required');
    } else if (error.response?.status === 401) {
      throw new Error('Unauthorized');
    } else if (error.response?.status === 404) {
      throw new Error('Application not found');
    } else if (error.response?.status === 500) {
      const errorData = error.response?.data;
      throw new Error(errorData?.message || 'Failed to get application details');
    }

    throw error;
  }
};

// Update application (if needed for future features)
export const updateApplication = async (applicationId, updateData) => {
  return await apiClient.put(`${API_ENDPOINTS.WORKER_JOB_APPLICATION}/${applicationId}`, updateData);
};

// Cancel/withdraw application
export const withdrawApplication = async (applicationId) => {
  try {
    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const response = await apiClient.delete(`${API_ENDPOINTS.WORKER_JOB_APPLICATION}/${applicationId}`);
    return response;
  } catch (error) {
    // Handle specific error responses as per API spec
    if (error.response?.status === 400) {
      const errorData = error.response?.data;
      if (errorData?.message === "Application ID is required") {
        throw new Error('Application ID is required');
      } else if (errorData?.message === "Application already withdrawn") {
        throw new Error('Application already withdrawn');
      }
    } else if (error.response?.status === 401) {
      throw new Error('Unauthorized');
    } else if (error.response?.status === 404) {
      throw new Error('Application not found');
    } else if (error.response?.status === 500) {
      const errorData = error.response?.data;
      if (errorData?.message === "Failed to withdraw application") {
        throw new Error(errorData.message);
      } else {
        throw new Error('Error withdrawing application');
      }
    }

    // Provide user-friendly error messages for backward compatibility
    if (error.message.includes('Authentication failed')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('not found')) {
      throw new Error('Application not found or already withdrawn.');
    } else if (error.message.includes('Server error')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};

// Utility functions for handling new status format
export const getCurrentStatus = (statusArray) => {
  if (!Array.isArray(statusArray)) {
    // Fallback for old format (string)
    return statusArray;
  }

  // Find the most recent active status
  const statusOrder = ['hired', 'rejected', 'interviewscheduled', 'shortlisted', 'reviewed', 'applied'];
  
  for (const statusType of statusOrder) {
    const statusObj = statusArray.find(s => {
      switch (statusType) {
        case 'hired': return s.is_hired === true;
        case 'rejected': return s.is_rejected === true;
        case 'interviewscheduled': return s.is_interviewscheduled === true;
        case 'shortlisted': return s.is_shortlisted === true;
        case 'reviewed': return s.is_reviewed === true;
        case 'applied': return s.is_applied === true;
        default: return false;
      }
    });
    
    if (statusObj) {
      return statusType;
    }
  }
  
  return 'applied'; // Default fallback
};

export const getDisplayStatus = (status) => {
  const currentStatus = getCurrentStatus(status);
  
  switch (currentStatus?.toLowerCase()) {
    case 'applied': return 'Applied';
    case 'reviewed':
    case 'reviewing': return 'Under Review';
    case 'shortlisted': return 'Shortlisted';
    case 'interview scheduled':
    case 'interviewscheduled': return 'Interview Scheduled';
    case 'hired': return 'Hired';
    case 'rejected': return 'Rejected';
    default: return 'Applied';
  }
};

export const getStatusDate = (statusArray, statusType) => {
  if (!Array.isArray(statusArray)) return null;
  
  const statusObj = statusArray.find(s => {
    switch (statusType) {
      case 'hired': return s.is_hired === true;
      case 'rejected': return s.is_rejected === true;
      case 'interviewscheduled': return s.is_interviewscheduled === true;
      case 'shortlisted': return s.is_shortlisted === true;
      case 'reviewed': return s.is_reviewed === true;
      case 'applied': return s.is_applied === true;
      default: return false;
    }
  });
  
  return statusObj?.date || null;
};
