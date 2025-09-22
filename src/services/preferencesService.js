import { apiClient } from './api/apiClient.js';

export const preferencesService = {
  getPreferences: async () => {
    try {
      return await apiClient.get('/jobseeker/profile/preferences');
    } catch (error) {
      // Handle 404 as empty preferences
      if (error.message.includes('404')) {
        console.log('Preferences not found - returning empty preferences');
        return {
          success: true,
          data: {
            preferred_location_ids: [],
            preferred_languages: [],
            is_fluent_in_english: false,
            preferred_work_modes: [],
            preferred_work_shifts: [],
            preferred_employment_types: [],
            preferred_job_roles: [],
            preferred_locations: [],
            preferred_salary_min: null,
            preferred_salary_max: null,
            is_open_to_remote: false,
            notification_preferences: {
              email_notifications: true,
              sms_notifications: true,
              job_alerts: true
            }
          }
        };
      }
      console.error('Error fetching preferences:', error);
      return { success: false, error: error.message };
    }
  },

  updatePreferences: async (preferencesData) => {
    try {
      const data = await apiClient.put('/jobseeker/profile/preferences', preferencesData);
      return { success: true, data: data };
    } catch (error) {
      console.error('Error updating preferences:', error);
      return { success: false, error: error.message };
    }
  }
};

// Export individual functions for backward compatibility
export const getPreferences = preferencesService.getPreferences;
export const updatePreferences = preferencesService.updatePreferences;

export default preferencesService;
