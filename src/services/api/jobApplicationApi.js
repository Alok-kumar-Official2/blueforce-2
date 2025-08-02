// Job Application API Service
import { API_BASE_URL } from '../../config/api';
import { getToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Helper function for authenticated API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = await getToken();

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

  const responseData = await response.json();
  return responseData;
};

// Apply for a job
export const applyForJob = async (jobId, coverLetter = '') => {
  try {
    // Validate jobId
    if (!jobId) {
      throw new Error('Job ID is required');
    }

    // Ensure jobId is a string or number, not an object
    let validJobId;
    if (typeof jobId === 'object') {
      validJobId = jobId.id || jobId._id || jobId.jobId;
      if (!validJobId) {
        console.error('Invalid job object:', jobId);
        throw new Error('Invalid job ID format');
      }
    } else {
      validJobId = jobId;
    }

    // Note: Resume is automatically handled by the backend using the user's authentication token
    // The backend will fetch the user's resume from their profile based on the Bearer token
    const payload = {
      jobId: validJobId.toString(),
      coverLetter: coverLetter || `Dear Hiring Manager,

I am very interested in this position and believe my skills and experience make me a perfect fit for your team. I would love to discuss how I can contribute to your organization.

Best regards`
    };

    const response = await apiRequest('/jobseeker/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });

    return response;
  } catch (error) {
    console.error('Apply for job error:', error);

    // Provide more specific error messages based on the actual error
    const errorMessage = error.message || 'Unknown error occurred';

    if (errorMessage.includes('401') || errorMessage.includes('Unauthorized')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (errorMessage.includes('400') || errorMessage.includes('Bad Request')) {
      throw new Error('Invalid application data. Please check your information and try again.');
    } else if (errorMessage.includes('409') || errorMessage.includes('Conflict')) {
      throw new Error('You have already applied for this job.');
    } else if (errorMessage.includes('404') || errorMessage.includes('Not Found')) {
      throw new Error('Job not found. It may have been removed or expired.');
    } else if (errorMessage.includes('500') || errorMessage.includes('Internal Server Error')) {
      throw new Error('Server error. Please try again later.');
    } else if (errorMessage.includes('Network')) {
      throw new Error('Network error. Please check your connection and try again.');
    }

    // If it's already a user-friendly message, pass it through
    if (errorMessage.includes('Job ID') || errorMessage.includes('Invalid')) {
      throw new Error(errorMessage);
    }

    // Default error message
    throw new Error('Failed to submit application. Please try again.');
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
    console.error('Get applied jobs error:', error);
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

// Cancel/withdraw application
export const withdrawApplication = async (applicationId) => {
  try {
    console.log('Withdrawing application:', applicationId);

    const response = await apiRequest(`/jobseeker/applications/${applicationId}`, {
      method: 'DELETE',
    });

    console.log('Application withdrawn successfully:', response);
    return response;
  } catch (error) {
    console.error('Withdraw application error:', error);

    // Provide more specific error messages
    if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('404')) {
      throw new Error('Application not found or already withdrawn.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};
