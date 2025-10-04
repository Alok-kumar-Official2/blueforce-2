// Profile API Services
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { removeToken } from '../../utils/secureStore';
import { apiClient } from './apiClient';

// Global token expiration handler - will be set by AuthContext
let tokenExpirationHandler = null;

export const setTokenExpirationHandler = (handler) => {
  tokenExpirationHandler = handler;
};

// Get profile data (including photos, resume, certifications)
export const getProfileData = async () => {
  try {
    return await apiClient.get(API_ENDPOINTS.WORKER_PROFILE);
  } catch (error) {
    // Handle 401 errors with token expiration handler
    if (error.message.includes('Authentication failed')) {
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null;
      }
      await removeToken();
    }

    console.error('Error fetching profile data:', error);
    throw error;
  }
};

// File Upload APIs
export const uploadResume = async (resumeFile) => {
  try {
    const formData = new FormData();
    formData.append('resumeFile', {
      uri: resumeFile.uri,
      type: resumeFile.type,
      name: resumeFile.name,
    });

    return await apiClient.postFormData(API_ENDPOINTS.WORKER_RESUME, formData);
  } catch (error) {
    console.error('Upload resume error:', error);
    throw error;
  }
};

export const uploadProfilePhoto = async (photoFile) => {
  try {
    const formData = new FormData();
    formData.append('profilePhoto', {
      uri: photoFile.uri,
      type: photoFile.type,
      name: photoFile.name,
    });

    return await apiClient.postFormData(API_ENDPOINTS.WORKER_PROFILE_PHOTO, formData);
  } catch (error) {
    console.error('Upload profile photo error:', error);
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
      formData.append('certificateFile', {
        uri: certificationData.certificateFile.uri,
        type: certificationData.certificateFile.type,
        name: certificationData.certificateFile.name,
      });
    }

    return await apiClient.postFormData(API_ENDPOINTS.WORKER_CERTIFICATE, formData);
  } catch (error) {
    console.error('Upload certification error:', error);
    throw error;
  }
};

export const deleteCertification = async (certificationId) => {
  try {
    return await apiClient.delete(`${API_ENDPOINTS.WORKER_CERTIFICATE}/${certificationId}`);
  } catch (error) {
    console.error('Delete certification error:', error);
    throw error;
  }
};

// Update profile data (professional info only)
export const updateProfileData = async (profileData) => {
  try {
    const result = await apiClient.put(API_ENDPOINTS.WORKER_PROFILE, profileData);
    return result;
  } catch (error) {
    console.error('profileApi - Request failed:', error);
    
    if (error.message.includes('Authentication failed')) {
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null;
      }
      await removeToken();
    }
    throw error;
  }
};

// Update personal info - will be updated once you provide the correct endpoint
export const updatePersonalInfo = async (personalData) => {
  try {
    const result = await apiClient.put(API_ENDPOINTS.WORKER_PERSONAL_INFO, personalData);
    
    return result;
  } catch (error) {
    if (error.message.includes('Authentication failed')) {
      if (tokenExpirationHandler) {
        tokenExpirationHandler();
        return null;
      }
      await removeToken();
    }
    throw error;
  }
};

// Additional file upload APIs
export const uploadAadhar = async (aadharFile) => {
  try {
    const formData = new FormData();
    formData.append('aadharFile', {
      uri: aadharFile.uri,
      type: aadharFile.type,
      name: aadharFile.name,
    });

    return await apiClient.postFormData(API_ENDPOINTS.WORKER_AADHAR, formData);
  } catch (error) {
    console.error('Upload aadhar error:', error);
    throw error;
  }
};

export const uploadPan = async (panFile) => {
  try {
    const formData = new FormData();
    formData.append('panFile', {
      uri: panFile.uri,
      type: panFile.type,
      name: panFile.name,
    });

    return await apiClient.postFormData(API_ENDPOINTS.WORKER_PAN, formData);
  } catch (error) {
    console.error('Upload pan error:', error);
    throw error;
  }
};
