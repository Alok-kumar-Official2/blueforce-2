import { apiClient } from './apiClient';

/**
 * Get jobseeker privacy settings
 */
export const getJobseekerSettings = async () => {
  try {
    const response = await apiClient.get('/jobseeker/settings');
    return response;
  } catch (error) {
    console.error('Error fetching jobseeker settings:', error);
    throw error;
  }
};

/**
 * Update jobseeker privacy settings
 */
export const updateJobseekerSettings = async (settings) => {
  try {
    const response = await apiClient.put('/jobseeker/settings', settings);
    return response;
  } catch (error) {
    console.error('Error updating jobseeker settings:', error);
    throw error;
  }
};