// Employer Document Upload API Service
import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { apiClient } from './apiClient';

/**
 * Upload company logo
 * @param {File} logoFile - Image file (jpg, png, max 2MB)
 * @returns {Promise} API response with logo URL
 */
export const uploadCompanyLogo = async (logoFile) => {
  try {
    if (!logoFile) {
      throw new Error('Logo file is required');
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(logoFile.type)) {
      throw new Error('Only JPG and PNG files are allowed for company logo');
    }

    // Validate file size (2MB max)
    const maxSize = 2 * 1024 * 1024; // 2MB in bytes
    if (logoFile.size > maxSize) {
      throw new Error('Logo file size must be less than 2MB');
    }

    const formData = new FormData();
    formData.append('companyLogo', logoFile);

    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_PROFILE_PHOTO, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error uploading company logo:', error);
    throw error;
  }
};

/**
 * Upload PAN document
 * @param {File} panFile - Document file (pdf, jpg, png, max 5MB)
 * @returns {Promise} API response with PAN document URL
 */
export const uploadPanDocument = async (panFile) => {
  try {
    if (!panFile) {
      throw new Error('PAN document is required');
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(panFile.type)) {
      throw new Error('Only PDF, JPG and PNG files are allowed for PAN document');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (panFile.size > maxSize) {
      throw new Error('PAN document size must be less than 5MB');
    }

    const formData = new FormData();
    formData.append('panDocument', panFile);

    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_PAN, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error uploading PAN document:', error);
    throw error;
  }
};

/**
 * Upload Aadhar document
 * @param {File} aadharFile - Document file (pdf, jpg, png, max 5MB)
 * @returns {Promise} API response with Aadhar document URL
 */
export const uploadAadharDocument = async (aadharFile) => {
  try {
    if (!aadharFile) {
      throw new Error('Aadhar document is required');
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(aadharFile.type)) {
      throw new Error('Only PDF, JPG and PNG files are allowed for Aadhar document');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (aadharFile.size > maxSize) {
      throw new Error('Aadhar document size must be less than 5MB');
    }

    const formData = new FormData();
    formData.append('aadharDocument', aadharFile);

    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_AADHAR, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error uploading Aadhar document:', error);
    throw error;
  }
};

/**
 * Upload GST document
 * @param {File} gstFile - Document file (pdf, jpg, png, max 5MB)
 * @returns {Promise} API response with GST document URL
 */
export const uploadGstDocument = async (gstFile) => {
  try {
    if (!gstFile) {
      throw new Error('GST document is required');
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(gstFile.type)) {
      throw new Error('Only PDF, JPG and PNG files are allowed for GST document');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (gstFile.size > maxSize) {
      throw new Error('GST document size must be less than 5MB');
    }

    const formData = new FormData();
    formData.append('gstDocument', gstFile);

    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_GST, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error uploading GST document:', error);
    throw error;
  }
};

/**
 * Upload Company Registration document
 * @param {File} registrationFile - Document file (pdf, jpg, png, max 5MB)
 * @returns {Promise} API response with company registration document URL
 */
export const uploadCompanyRegistration = async (registrationFile) => {
  try {
    if (!registrationFile) {
      throw new Error('Company registration document is required');
    }

    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    if (!allowedTypes.includes(registrationFile.type)) {
      throw new Error('Only PDF, JPG and PNG files are allowed for company registration document');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB in bytes
    if (registrationFile.size > maxSize) {
      throw new Error('Company registration document size must be less than 5MB');
    }

    const formData = new FormData();
    formData.append('companyRegistrationDocument', registrationFile);

    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_REGISTRATION, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  } catch (error) {
    console.error('Error uploading company registration document:', error);
    throw error;
  }
};

/**
 * Get file size in human readable format
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Validate file for document upload
 * @param {File} file - File to validate
 * @param {string} documentType - Type of document (logo, document)
 * @returns {object} Validation result
 */
export const validateDocumentFile = (file, documentType = 'document') => {
  if (!file) {
    return { isValid: false, error: 'Please select a file' };
  }

  const isLogo = documentType === 'logo';
  const allowedTypes = isLogo 
    ? ['image/jpeg', 'image/jpg', 'image/png']
    : ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
  
  const maxSize = isLogo ? 2 * 1024 * 1024 : 5 * 1024 * 1024; // 2MB for logo, 5MB for documents
  const maxSizeText = isLogo ? '2MB' : '5MB';
  const allowedTypesText = isLogo ? 'JPG, PNG' : 'PDF, JPG, PNG';

  if (!allowedTypes.includes(file.type)) {
    return { 
      isValid: false, 
      error: `Only ${allowedTypesText} files are allowed` 
    };
  }

  if (file.size > maxSize) {
    return { 
      isValid: false, 
      error: `File size must be less than ${maxSizeText}` 
    };
  }

  return { isValid: true, error: null };
};
