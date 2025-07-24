// Education API Service
import { getToken } from '../utils/secureStore';

const API_BASE_URL = 'https://devapi.blueforce.app';

// Get all education records for the user
export const getEducation = async () => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log('Fetching education records...');
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/education`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    // console.log('Education records fetched successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error fetching education:', error);
    return { success: false, error: error.message };
  }
};

// Add a new education record
export const addEducation = async (educationData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log('Adding new education:', educationData);
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/education`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(educationData),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Add education error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    // console.log('Education added successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error adding education:', error);
    return { success: false, error: error.message };
  }
};

// Delete an education record
export const deleteEducation = async (educationId) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log(`Deleting education with ID: ${educationId}`);
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/education/${educationId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Delete education error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    console.log(`Education ${educationId} deleted successfully`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting education:', error);
    return { success: false, error: error.message };
  }
};

// Update an education record
export const updateEducation = async (educationId, educationData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // console.log(`Updating education ${educationId} with data:`, educationData);
    const url = `${API_BASE_URL}/jobseeker/profile/education/${educationId}`;
    // console.log(`Update URL: ${url}`);
    
    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(educationData),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Update education error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log(`Education ${educationId} updated successfully:`, data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error updating education:', error);
    return { success: false, error: error.message };
  }
};
