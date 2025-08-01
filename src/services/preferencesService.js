// Preferences Service for API interactions
import { API_BASE_URL } from '../config/api';
import { getToken } from '../utils/secureStore';

// Get user preferences
export const getPreferences = async () => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Fetching user preferences...');
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/preferences`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Handle 404 (preferences not found) as a normal case
      if (response.status === 404) {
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

      // For other errors, still throw
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Preferences fetched successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error fetching preferences:', error);
    return { success: false, error: error.message };
  }
};

// Update user preferences
export const updatePreferences = async (preferencesData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Updating user preferences:', preferencesData);
    // console.log('Update request body JSON:', JSON.stringify(preferencesData));
    
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/preferences`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(preferencesData),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Update preferences error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Preferences updated successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error updating preferences:', error);
    return { success: false, error: error.message };
  }
};
