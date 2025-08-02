// Profile API Services
import { API_BASE_URL } from '../../config/api';
import { getToken, removeToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Global token expiration handler - will be set by AuthContext
let tokenExpirationHandler = null;

export const setTokenExpirationHandler = (handler) => {
  tokenExpirationHandler = handler;
};

// Helper function to handle API responses with token expiration
const handleApiResponse = async (response) => {
  // Don't handle 401 here anymore - let individual functions handle it
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Request failed');
  }

  return result;
};

// Helper function to get auth headers
const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// Helper function for multipart form data headers
const getMultipartHeaders = async () => {
  const token = await getToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'multipart/form-data',
  };
};

// Profile Photo APIs
 

// export const deleteProfilePhoto = async () => {
//   try {
//     const response = await fetch(`${API_BASE}/jobseeker/profile/photo`, {
//       method: 'DELETE',
//       headers: await getAuthHeaders(),
//     });

//     const result = await response.json();
//     if (!response.ok) {
//       throw new Error(result.error || 'Failed to delete profile photo');
//     }

//     return result;
//   } catch (error) {
//     console.error('Delete profile photo error:', error);
//     throw error;
//   }
// };

// Resume APIs
//  

export const deleteResume = async () => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile/resume`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'Failed to delete resume');
    }

    return result;
  } catch (error) {
    console.error('Delete resume error:', error);
    throw error;
  }
};

// Certification APIs
export const uploadCertification = async (certificationData) => {
  try {
    const formData = new FormData();
    
    // Add text fields
    formData.append('name', certificationData.certificateName);
    formData.append('description', certificationData.certificateDescription || '');
    formData.append('issuing_organization', certificationData.issuingOrganization || '');
    formData.append('issue_date', certificationData.issueDate || '');
    formData.append('expiry_date', certificationData.expiryDate || '');
    formData.append('credential_id', certificationData.credentialId || '');
    formData.append('credential_url', certificationData.credentialUrl || '');

    // Add file if exists
    if (certificationData.certificateFile) {
      formData.append('certificate_file', {
        uri: certificationData.certificateFile.uri,
        type: certificationData.certificateFile.type,
        name: certificationData.certificateFile.name,
      });
    }

    const response = await fetch(`${API_BASE}/jobseeker/profile/certifications`, {
      method: 'POST',
      headers: await getMultipartHeaders(),
      body: formData,
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'Failed to upload certification');
    }

    return result;
  } catch (error) {
    console.error('Upload certification error:', error);
    throw error;
  }
};

export const deleteCertification = async (certificationId) => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile/certifications/${certificationId}`, {
      method: 'DELETE',
      headers: await getAuthHeaders(),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || 'Failed to delete certification');
    }

    return result;
  } catch (error) {
    console.error('Delete certification error:', error);
    throw error;
  }
};

// Update profile data
export const updateProfileData = async (profileData) => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify(profileData),
    });

    // Check for 401 first before processing response
    if (response.status === 401) {
      await removeToken();
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null;
      }
      throw new Error('Session expired');
    }

    const result = await handleApiResponse(response);
    return result;
  } catch (error) {
    if (error.message === 'Session expired') {
      return null;
    }
    throw error;
  }
};

// Update personal info
export const updatePersonalInfo = async (personalData) => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile/personal-info`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify(personalData),
    });

    // Check for 401 first before processing response
    if (response.status === 401) {
      await removeToken();
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null;
      }
      throw new Error('Session expired');
    }

    const result = await handleApiResponse(response);
    return result;
  } catch (error) {
    if (error.message === 'Session expired') {
      return null;
    }
    throw error;
  }
};

// Get profile data (including photos, resume, certifications)
export const getProfileData = async () => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    // Check for 401 first before processing response
    if (response.status === 401) {
      await removeToken();
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null; // Don't throw error, let the handler manage the flow
      }
      throw new Error('Session expired');
    }

    const result = await handleApiResponse(response);
    return result;
  } catch (error) {
    // Don't log or throw errors for token expiration
    if (error.message === 'Session expired') {
      return null;
    }
    throw error;
  }
};
