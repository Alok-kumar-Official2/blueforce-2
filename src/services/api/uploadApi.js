// Upload API Services for Profile Photo, Resume, and Certificates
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
 * Upload Profile Photo
 * Endpoint: {{base_url}}/jobseeker/upload/profile-photo
 * Payload: profilePhoto (file - JPG, PNG, max 5MB)
 */
export const uploadProfilePhoto = async (imageFile) => {
  try {
    // Validate input
    if (!imageFile || !imageFile.uri) {
      throw new Error('Invalid image file provided');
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
      name: imageFile.name || 'profile.jpg',
    };

    formData.append('profilePhoto', fileObject);

    // Add timeout to the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE}/jobseeker/upload/profile-photo`, {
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
    console.error('Upload profile photo error:', error);

    // Provide more specific error messages
    if (error.name === 'AbortError') {
      throw new Error('Upload timeout. Please check your internet connection and try again.');
    } else if (error.message.includes('Network request failed')) {
      throw new Error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('413')) {
      throw new Error('File too large. Please select an image smaller than 5MB.');
    } else if (error.message.includes('415')) {
      throw new Error('Unsupported file type. Please select a JPG or PNG image.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};


/**
 * Upload Resume
 * Endpoint: {{base_url}}/jobseeker/upload/resume
 * Payload: resume (file - PDF, DOC, DOCX, max 10MB)
 */
export const uploadResume = async (resumeFile) => {
  try {
    // Validate input
    if (!resumeFile || !resumeFile.uri) {
      throw new Error('Invalid resume file provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    // Create FormData
    const formData = new FormData();

    // Fix the MIME type issue - ensure proper MIME type format
    let mimeType = resumeFile.type;

    if (!mimeType || mimeType === 'document' || mimeType === 'application/octet-stream') {
      // Fix common issue where type is generic or missing
      const fileName = resumeFile.name || '';
      const extension = fileName.split('.').pop()?.toLowerCase();

      switch (extension) {
        case 'pdf':
          mimeType = 'application/pdf';
          break;
        case 'doc':
          mimeType = 'application/msword';
          break;
        case 'docx':
          mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
          break;
        default:
          mimeType = 'application/pdf'; // Default to PDF
      }
    }

    const fileObject = {
      uri: resumeFile.uri,
      type: mimeType,
      name: resumeFile.name || 'resume.pdf',
    };

    // Server expects 'resumeFile' field name
    formData.append('resumeFile', fileObject);

    // Add timeout to the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE}/jobseeker/upload/resume`, {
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
    console.error('Upload resume error:', error);

    // Provide more specific error messages
    if (error.name === 'AbortError') {
      throw new Error('Upload timeout. Please check your internet connection and try again.');
    } else if (error.message.includes('Network request failed')) {
      throw new Error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('413')) {
      throw new Error('File too large. Please select a resume smaller than 10MB.');
    } else if (error.message.includes('415')) {
      throw new Error('Unsupported file type. Please select a PDF, DOC, or DOCX file.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};



/**
 * Upload Certificate
 * Endpoint: {{base_url}}/jobseeker/upload/certificate
 * Payload: certificate (file - PDF, JPG, PNG, max 10MB)
 */
export const uploadCertificate = async (certificateFile) => {
  try {
    const formData = new FormData();
    formData.append('certificate', {
      uri: certificateFile.uri,
      type: certificateFile.type,
      name: certificateFile.name,
    });

    const response = await fetch(`${API_BASE}/jobseeker/upload/certificate`, {
      method: 'POST',
      headers: await getMultipartHeaders(),
      body: formData,
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || result.message || 'Failed to upload certificate');
    }

    return result;
  } catch (error) {
    console.error('Upload certificate error:', error);
    throw error;
  }
};

/**
 * Get Profile Data (includes profile_photo_url, resumeUrl, certificates)
 * Endpoint: {{base_url}}/jobseeker/profile
 */
export const getProfileData = async () => {
  try {
    const response = await fetch(`${API_BASE}/jobseeker/profile`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    const result = await response.json();
    if (!response.ok) {
      throw new Error(result.error || result.message || 'Failed to fetch profile data');
    }

    return result;
  } catch (error) {
    console.error('Get profile data error:', error);
    throw error;
  }
};

/**
 * Upload Aadhar Document
 * Endpoint: {{base_url}}/jobseeker/upload/aadhar
 * Payload: aadharFile (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadAadhar = async (aadharFile) => {
  try {
    // Validate input
    if (!aadharFile || !aadharFile.uri) {
      throw new Error('Invalid Aadhar file provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    // Create FormData
    const formData = new FormData();

    // Fix the MIME type issue - ensure proper MIME type format
    let mimeType = aadharFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: aadharFile.uri,
      type: mimeType,
      name: aadharFile.name || 'aadhar.pdf',
    };

    formData.append('aadharFile', fileObject);

    // Add timeout to the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE}/jobseeker/upload/aadhar`, {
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
    console.error('Upload Aadhar error:', error);

    // Provide more specific error messages
    if (error.name === 'AbortError') {
      throw new Error('Upload timeout. Please check your internet connection and try again.');
    } else if (error.message.includes('Network request failed')) {
      throw new Error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('413')) {
      throw new Error('File too large. Please select an Aadhar document smaller than 5MB.');
    } else if (error.message.includes('415')) {
      throw new Error('Unsupported file type. Please select a PDF, JPG, or PNG file.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};

/**
 * Upload PAN Document
 * Endpoint: {{base_url}}/jobseeker/upload/pan
 * Payload: panFile (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadPan = async (panFile) => {
  try {
    // Validate input
    if (!panFile || !panFile.uri) {
      throw new Error('Invalid PAN file provided');
    }

    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found. Please login again.');
    }

    // Create FormData
    const formData = new FormData();

    // Fix the MIME type issue - ensure proper MIME type format
    let mimeType = panFile.type || 'image/jpeg';
    if (mimeType === 'image') {
      mimeType = 'image/jpeg';
    }

    const fileObject = {
      uri: panFile.uri,
      type: mimeType,
      name: panFile.name || 'pan.pdf',
    };

    formData.append('panFile', fileObject);

    // Add timeout to the request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

    const response = await fetch(`${API_BASE}/jobseeker/upload/pan`, {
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
    console.error('Upload PAN error:', error);

    // Provide more specific error messages
    if (error.name === 'AbortError') {
      throw new Error('Upload timeout. Please check your internet connection and try again.');
    } else if (error.message.includes('Network request failed')) {
      throw new Error('Network connection failed. Please check your internet connection and try again.');
    } else if (error.message.includes('401')) {
      throw new Error('Authentication failed. Please login again.');
    } else if (error.message.includes('413')) {
      throw new Error('File too large. Please select a PAN document smaller than 5MB.');
    } else if (error.message.includes('415')) {
      throw new Error('Unsupported file type. Please select a PDF, JPG, or PNG file.');
    } else if (error.message.includes('500')) {
      throw new Error('Server error. Please try again later.');
    }

    throw error;
  }
};

/**
 * Helper function to extract file info from Supabase signed URL
 */
export const extractFileInfoFromUrl = (signedUrl, defaultName = 'file') => {
  if (!signedUrl) return null;

  try {
    // Extract filename from the URL path
    const urlParts = signedUrl.split('/');
    const filePathPart = urlParts.find(part => part.includes('_'));
    const fileName = filePathPart ? filePathPart.split('_').slice(1).join('_') : defaultName;

    return {
      name: fileName,
      url: signedUrl,
      uploadedAt: new Date().toISOString(), // You might want to extract this from the URL or API response
    };
  } catch (error) {

    return {
      name: defaultName,
      url: signedUrl,
      uploadedAt: new Date().toISOString(),
    };
  }
};

// ============================================
// EMPLOYER UPLOAD FUNCTIONS
// ============================================

/**
 * Upload Employer PAN Document
 * Endpoint: {{base_url}}/employer/upload/pan
 * Payload: panDocument (file - PDF, JPG, PNG, max 5MB)
 */
export const uploadEmployerPan = async (panFile) => {
  try {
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

    formData.append('panDocument', fileObject);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${API_BASE}/employer/upload/pan`, {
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
    console.error('Upload Employer PAN error:', error);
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
    const response = await fetch(`${API_BASE}/employer/profile`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    const result = await response.json();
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
