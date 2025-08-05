// Custom hook for managing user preferences
import { useEffect, useState } from 'react';
import { getPreferences, updatePreferences } from '../services/preferencesService';

export const usePreferences = () => {
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Transform API response to match UI expectations
  const transformPreferencesData = (apiData) => {
    // Handle null apiData
    if (!apiData) return null;
    
    return {
      id: apiData.id,
      user_id_fk: apiData.user_id_fk,
      current_location_id: apiData.current_location_id,
      preferred_location_ids: Array.isArray(apiData.preferred_location_ids) ? apiData.preferred_location_ids : [],
      preferred_languages: Array.isArray(apiData.preferred_languages) ? apiData.preferred_languages : [],
      is_fluent_in_english: apiData.is_fluent_in_english || false,
      preferred_work_modes: Array.isArray(apiData.preferred_work_modes) ? apiData.preferred_work_modes : [],
      preferred_work_shifts: Array.isArray(apiData.preferred_work_shifts) ? apiData.preferred_work_shifts : [],
      preferred_employment_types: Array.isArray(apiData.preferred_employment_types) ? apiData.preferred_employment_types : [],
      preferred_job_roles: Array.isArray(apiData.preferred_job_roles) ? apiData.preferred_job_roles : [],
      preferred_locations: Array.isArray(apiData.preferred_locations) ? apiData.preferred_locations : [],
      preferred_salary_min: apiData.preferred_salary_min || null,
      preferred_salary_max: apiData.preferred_salary_max || null,
      is_open_to_remote: apiData.is_open_to_remote || false,
      notification_preferences: apiData.notification_preferences || {
        email_notifications: true,
        sms_notifications: true,
        job_alerts: true
      },
      created_at: apiData.created_at,
      updated_at: apiData.updated_at,
      deleted_at: apiData.deleted_at
    };
  };

  // Fetch preferences from API
  const fetchPreferences = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await getPreferences();

      if (result.success) {
        const transformedData = transformPreferencesData(result.data);
        setPreferences(transformedData);
      } else {
        setError(result.error);
      }
    } catch (err) {
      // Don't set error for "Preferences not found" - it's a normal case
      if (err.message !== 'Preferences not found') {
        console.error('Preferences fetch exception:', err);
        setError(err.message);
      } else {
        // Set empty preferences for new users
        setPreferences({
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
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Update preferences
  const handleUpdatePreferences = async (preferencesData) => {
    try {
      setError(null);
      
      // console.log('Updating preferences with data:', preferencesData);
      const result = await updatePreferences(preferencesData);
      
      if (result.success) {
        // console.log('Raw preferences update response:', result.data);

        // Handle the response - it might be nested or direct
        let updatedPreferences = result.data;

        // Check if the response has nested preferences data
        if (result.data.preferences) {
          updatedPreferences = result.data.preferences;
        } else if (result.data.data) {
          updatedPreferences = result.data.data;
        }

        // console.log('Extracted updated preferences data:', updatedPreferences);

        // Transform the updated preferences data
        const transformedPreferences = transformPreferencesData(updatedPreferences);
        // console.log('Transformed updated preferences:', transformedPreferences);

        // Update preferences in local state
        setPreferences(transformedPreferences);

        return { success: true, data: transformedPreferences };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Fetch preferences on component mount
  useEffect(() => {
    fetchPreferences();
  }, []);

  return {
    preferences,
    loading,
    error,
    fetchPreferences,
    updatePreferences: handleUpdatePreferences,
    refetch: fetchPreferences
  };
};
