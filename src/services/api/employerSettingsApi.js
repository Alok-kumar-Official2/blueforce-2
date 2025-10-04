import { apiClient } from './apiClient';

/**
 * Get employer privacy/profile settings
 */
export const getEmployerSettings = async () => {
  try {
    const response = await apiClient.get('/employer/settings');
    return response;
  } catch (error) {
    console.error('Error fetching employer settings:', error);
    throw error;
  }
};

/**
 * Update employer privacy/profile settings
 */
export const updateEmployerSettings = async (settings) => {
  try {
    const response = await apiClient.put('/employer/settings', settings);
    return response;
  } catch (error) {
    console.error('Error updating employer settings:', error);
    throw error;
  }
};