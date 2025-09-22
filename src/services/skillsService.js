import { apiClient } from './api/apiClient.js';

export const skillsService = {
  fetchSkills: async () => {
    try {
      return await apiClient.get('/jobseeker/profile/skills');
    } catch (error) {
      console.error('Error fetching skills:', error);
      throw error;
    }
  },

  createSkill: async (skillData) => {
    try {
      // Backend expects an array of skills in the format: { skills: [...] }
      const payload = {
        skills: Array.isArray(skillData) ? skillData : [skillData]
      };
      return await apiClient.post('/jobseeker/profile/skills', payload);
    } catch (error) {
      console.error('Error creating skill:', error);
      throw error;
    }
  },

  updateSkill: async (skillId, skillData) => {
    try {
      return await apiClient.put('/jobseeker/profile/skills/' + skillId, skillData);
    } catch (error) {
      console.error('Error updating skill:', error);
      throw error;
    }
  },

  deleteSkill: async (skillId) => {
    try {
      return await apiClient.delete('/jobseeker/profile/skills/' + skillId);
    } catch (error) {
      console.error('Error deleting skill:', error);
      throw error;
    }
  }
};

// Export individual functions for backward compatibility
export const getSkills = skillsService.fetchSkills;
export const addSkill = skillsService.createSkill;
export const updateSkill = skillsService.updateSkill;
export const deleteSkill = skillsService.deleteSkill;

export default skillsService;
