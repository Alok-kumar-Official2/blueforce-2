import { apiClient } from './api/apiClient.js';

export const experienceService = {
  // Get all work experience entries
  getWorkExperience: async () => {
    try {
      return await apiClient.get('/jobseeker/profile/workexperience');
    } catch (error) {
      console.error('Error fetching work experience:', error);
      throw error;
    }
  },

  // Create new work experience
  createWorkExperience: async (experienceData) => {
    try {
      const result = await apiClient.post('/jobseeker/profile/workexperience', experienceData);
      return result;
    } catch (error) {
      throw error;
    }
  },

  // Update existing work experience
  updateWorkExperience: async (experienceId, experienceData) => {
    try {
      return await apiClient.put('/jobseeker/profile/workexperience/' + experienceId, experienceData);
    } catch (error) {
      console.error('Error updating work experience:', error);
      throw error;
    }
  },

  // Delete work experience
  deleteWorkExperience: async (experienceId) => {
    try {
      return await apiClient.delete('/jobseeker/profile/workexperience/' + experienceId);
    } catch (error) {
      console.error('Error deleting work experience:', error);
      throw error;
    }
  }
};

// Export individual functions for backward compatibility
export const getWorkExperience = experienceService.getWorkExperience;
export const createWorkExperience = experienceService.createWorkExperience;
export const updateWorkExperience = experienceService.updateWorkExperience;
export const deleteWorkExperience = experienceService.deleteWorkExperience;

export default experienceService;
