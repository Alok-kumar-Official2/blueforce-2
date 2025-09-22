import { apiClient } from './api/apiClient.js';

export const educationService = {
  // Get all education entries
  getEducation: async () => {
    try {
      return await apiClient.get('/jobseeker/profile/education');
    } catch (error) {
      console.error('Error fetching education:', error);
      throw error;
    }
  },

  // Create new education entry
  createEducation: async (educationData) => {
    try {
      return await apiClient.post('/jobseeker/profile/education', educationData);
    } catch (error) {
      console.error('Error creating education:', error);
      throw error;
    }
  },

  // Update existing education entry
  updateEducation: async (educationId, educationData) => {
    try {
      return await apiClient.put('/jobseeker/profile/education/' + educationId, educationData);
    } catch (error) {
      console.error('Error updating education:', error);
      throw error;
    }
  },

  // Delete education entry
  deleteEducation: async (educationId) => {
    try {
      return await apiClient.delete('/jobseeker/profile/education/' + educationId);
    } catch (error) {
      console.error('Error deleting education:', error);
      throw error;
    }
  }
};

// Export individual functions for backward compatibility
export const getEducation = educationService.getEducation;
export const createEducation = educationService.createEducation;
export const updateEducation = educationService.updateEducation;
export const deleteEducation = educationService.deleteEducation;

export default educationService;
