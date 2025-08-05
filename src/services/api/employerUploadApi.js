// Employer Upload API Services
import { API_BASE_URL } from '../../config/api';
import { getToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Helper function to get auth headers for multipart form data
const getMultipartHeaders = async () => {
  const token = await getToken();

  if (!token) {
    throw new Error('No authentication token found. Please login again.');
  }

  return {
    'Authorization': `Bearer ${token}`,
    // Don't set Content-Type for FormData - let the browser set it with boundary
  };
};

// Helper function to get auth headers for JSON
const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

/**
 * Upload Employer PAN Document
 * Endpoint: {{base_url}}/employer/upload/pan
 * Payload: panDocument (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadEmployerPan = async (panFile) => {
  try {
    console.log('uploadEmployerPan called with file:', panFile);

    if (!panFile || !panFile.uri) {
      throw new Error('Invalid PAN document provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const formData = new FormData();
    let mimeType = panFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: panFile.uri,
      type: mimeType,
      name: panFile.name || 'company-pan.pdf',
    };

    console.log('uploadEmployerPan - File object:', fileObject);
    formData.append('panDocument', fileObject);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    console.log('uploadEmployerPan - Making API call to:', `${API_BASE}/employer/upload/pan`);
    const response = await fetch(`${API_BASE}/employer/upload/pan`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    console.log('uploadEmployerPan - Response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.log('uploadEmployerPan - Error response:', errorText);
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    console.log('uploadEmployerPan - Success response:', result);
    return result;

  } catch (error) {
    console.error('Upload Employer PAN error:', error);
    throw error;
  }
};

/**
 * Upload Employer Aadhar Document
 * Endpoint: {{base_url}}/employer/upload/aadhar
 * Payload: aadharDocument (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadEmployerAadhar = async (aadharFile) => {
  try {
    if (!aadharFile || !aadharFile.uri) {
      throw new Error('Invalid Aadhar document provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const formData = new FormData();
    let mimeType = aadharFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: aadharFile.uri,
      type: mimeType,
      name: aadharFile.name || 'company-aadhar.pdf',
    };

    formData.append('aadharDocument', fileObject);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${API_BASE}/employer/upload/aadhar`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Upload Employer Aadhar error:', error);
    throw error;
  }
};

/**
 * Upload Employer GST Document
 * Endpoint: {{base_url}}/employer/upload/gst
 * Payload: gstDocument (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadEmployerGst = async (gstFile) => {
  try {
    if (!gstFile || !gstFile.uri) {
      throw new Error('Invalid GST document provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const formData = new FormData();
    let mimeType = gstFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: gstFile.uri,
      type: mimeType,
      name: gstFile.name || 'company-gst.pdf',
    };

    formData.append('gstDocument', fileObject);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${API_BASE}/employer/upload/gst`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Upload Employer GST error:', error);
    throw error;
  }
};

/**
 * Upload Employer Company Registration Document
 * Endpoint: {{base_url}}/employer/upload/company-registration
 * Payload: companyRegistrationDocument (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadEmployerCompanyRegistration = async (registrationFile) => {
  try {
    if (!registrationFile || !registrationFile.uri) {
      throw new Error('Invalid company registration document provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    const formData = new FormData();
    let mimeType = registrationFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: registrationFile.uri,
      type: mimeType,
      name: registrationFile.name || 'company-registration.pdf',
    };

    formData.append('companyRegistrationDocument', fileObject);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${API_BASE}/employer/upload/company-registration`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Upload Employer Company Registration error:', error);
    throw error;
  }
};

/**
 * Get Employer Profile Data
 * Endpoint: {{base_url}}/employer/profile
 */
export const getEmployerProfileData = async () => {
  try {
    console.log('getEmployerProfileData - Making API call to:', `${API_BASE}/employer/profile`);
    const response = await fetch(`${API_BASE}/employer/profile`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    console.log('getEmployerProfileData - Response status:', response.status);
    const result = await response.json();
    console.log('getEmployerProfileData - Response data:', result);

    if (!response.ok) {
      throw new Error(result.error || result.message || 'Failed to fetch employer profile data');
    }

    return result;
  } catch (error) {
    console.error('Get employer profile data error:', error);
    throw error;
  }
};

/**
 * Upload Employer Company Logo
 * Endpoint: {{base_url}}/employer/upload/company-logo
 * Payload: companyLogo (file - JPG, PNG, max 2MB)
 */
export const uploadEmployerCompanyLogo = async (imageFile) => {
  try {
    // Validate input
    if (!imageFile || !imageFile.uri) {
      throw new Error('Invalid company logo provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    // Create FormData
    const formData = new FormData();

    // Fix the MIME type issue - ensure proper MIME type format
    let mimeType = imageFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      // Fix common issue where type is just "image" instead of "image/jpeg"
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: imageFile.uri,
      type: mimeType,
      name: imageFile.name || 'company-logo.jpg',
    };

    formData.append('companyLogo', fileObject);

    // Add timeout to the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE}/employer/upload/company-logo`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        // Don't set Content-Type for FormData - let the runtime set it with boundary
      },
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Upload failed: ${response.status} ${response.statusText} - ${errorText}`);
    }

    const result = await response.json();
    return result;

  } catch (error) {
    console.error('Upload company logo error:', error);
    throw error;
  }
};
