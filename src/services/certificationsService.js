// Certifications Service for API interactions
import { API_BASE_URL } from '../config/api';
import { getToken } from '../utils/secureStore';

// Get all certifications
export const getCertifications = async () => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }


    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/certifications`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();

        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {

      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Certifications fetched successfully:', data);
    return { success: true, data: data };
  } catch (error) {

    return { success: false, error: error.message };
  }
};

// Add a new certification
export const addCertification = async (certificationData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Adding new certification:', certificationData);
    // console.log('Request body JSON:', JSON.stringify(certificationData));

    let response;

    // Check if file is provided to determine request type
    if (certificationData.certificateFile && certificationData.certificateFile.uri && !certificationData.certificateFile.uri.startsWith('sample://')) {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('certificateName', certificationData.certificateName);
      formData.append('certificateDescription', certificationData.certificateDescription);
      formData.append('certificateFile', {
        uri: certificationData.certificateFile.uri,
        type: certificationData.certificateFile.type,
        name: certificationData.certificateFile.name,
      });
      formData.append('status', 'pending');

      response = await fetch(`${API_BASE_URL}/jobseeker/profile/certifications`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });
    } else {
      // Send JSON data without file
      const jsonData = {
        certificateName: certificationData.certificateName,
        certificateDescription: certificationData.certificateDescription,
        status: 'pending'
      };

      response = await fetch(`${API_BASE_URL}/jobseeker/profile/certifications`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jsonData),
      });
    }

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();

        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {

      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Certification added successfully:', data);
    return { success: true, data: data };
  } catch (error) {

    return { success: false, error: error.message };
  }
};

// Delete a certification
export const deleteCertification = async (certificationId) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }


    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/certifications/${certificationId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();

        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {

      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log(`Certification ${certificationId} deleted successfully:`, data);
    return { success: true, data: data };
  } catch (error) {

    return { success: false, error: error.message };
  }
};
