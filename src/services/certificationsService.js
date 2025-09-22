import { apiClient } from './api/apiClient.js';

export const certificationsService = {
  // Get all certifications
  getCertifications: async () => {
    try {
      return await apiClient.get('/jobseeker/profile/certifications');
    } catch (error) {
      console.error('Error fetching certifications:', error);
      throw error;
    }
  },

  // Create new certification (with or without file upload)
  createCertification: async (certificationData, certificateFile = null) => {
    try {
      if (certificateFile) {
        // Handle file upload using multipart form data
        const formData = new FormData();
        Object.keys(certificationData).forEach(key => {
          formData.append(key, certificationData[key]);
        });
        formData.append('certificateFile', certificateFile);
        
        return await apiClient.postFormData('/jobseeker/profile/certifications', formData);
      } else {
        // Regular JSON POST
        return await apiClient.post('/jobseeker/profile/certifications', certificationData);
      }
    } catch (error) {
      console.error('Error creating certification:', error);
      throw error;
    }
  },

  // Update existing certification
  updateCertification: async (certificationId, certificationData, certificateFile = null) => {
    try {
      if (certificateFile) {
        // Handle file upload using multipart form data
        const formData = new FormData();
        Object.keys(certificationData).forEach(key => {
          formData.append(key, certificationData[key]);
        });
        formData.append('certificateFile', certificateFile);
        
        return await apiClient.putFormData('/jobseeker/profile/certifications/' + certificationId, formData);
      } else {
        // Regular JSON PUT
        return await apiClient.put('/jobseeker/profile/certifications/' + certificationId, certificationData);
      }
    } catch (error) {
      console.error('Error updating certification:', error);
      throw error;
    }
  },

  // Delete certification
  deleteCertification: async (certificationId) => {
    try {
      return await apiClient.delete('/jobseeker/profile/certifications/' + certificationId);
    } catch (error) {
      console.error('Error deleting certification:', error);
      throw error;
    }
  }
};

// Export individual functions for backward compatibility
export const getCertifications = certificationsService.getCertifications;
export const createCertification = certificationsService.createCertification;
export const updateCertification = certificationsService.updateCertification;
export const deleteCertification = certificationsService.deleteCertification;

export default certificationsService;
