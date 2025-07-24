// Experience Service for API interactions
import { API_BASE_URL } from '../config/api';
import { getToken } from '../utils/secureStore';

// Get all experience records
export const getExperience = async () => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Fetching experience records...');
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/workexperience`, {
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
        console.error('Get experience error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Experience records fetched successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error fetching experience:', error);
    return { success: false, error: error.message };
  }
};

// Add a new experience record
export const addExperience = async (experienceData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Adding new experience:', experienceData);
    // console.log('Request body JSON:', JSON.stringify(experienceData));
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/workexperience`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(experienceData),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Add experience error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Experience added successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error adding experience:', error);
    return { success: false, error: error.message };
  }
};

// Delete an experience record
export const deleteExperience = async (experienceId) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log(`Deleting experience ${experienceId}...`);
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/workexperience/${experienceId}`, {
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
        console.error('Delete experience error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log(`Experience ${experienceId} deleted successfully:`, data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error deleting experience:', error);
    return { success: false, error: error.message };
  }
};

// Update an experience record
export const updateExperience = async (experienceId, experienceData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log(`Updating experience ${experienceId} with data:`, experienceData);
    // console.log('Update request body JSON:', JSON.stringify(experienceData));
    const url = `${API_BASE_URL}/jobseeker/profile/workexperience/${experienceId}`;
    // console.log(`Update URL: ${url}`);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(experienceData),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Update experience error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log(`Experience ${experienceId} updated successfully:`, data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error updating experience:', error);
    return { success: false, error: error.message };
  }
};
