// Skills API Service
import { API_BASE_URL } from '../config/api';
import { getToken } from '../utils/secureStore';



// Get all skills for the user
export const getSkills = async () => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/skills`, {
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
    return { success: true, data: data };
  } catch (error) {
    console.error('Error fetching skills:', error);
    return { success: false, error: error.message };
  }
};

// Add a new skill
export const addSkill = async (skillData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    // Wrap single skill in skills array as per API specification
    const payload = {
      skills: [skillData]
    };

    console.log('Adding new skill:', payload);
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/skills`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();
    console.log('Skill added successfully:', data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error adding skill:', error);
    return { success: false, error: error.message };
  }
};

// Delete a skill
export const deleteSkill = async (skillId) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log(`Deleting skill with ID: ${skillId}`);
    const response = await fetch(`${API_BASE_URL}/jobseeker/profile/skills/${skillId}`, {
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
        console.error('Delete skill error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    console.log(`Skill ${skillId} deleted successfully`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting skill:', error);
    return { success: false, error: error.message };
  }
};

// Update a skill
export const updateSkill = async (skillId, skillData) => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    console.log(`Updating skill ${skillId} with data:`, skillData);
    const url = `${API_BASE_URL}/jobseeker/profile/skills/${skillId}`;
    console.log(`Update URL: ${url}`);

    // Some APIs might expect the ID in the body as well
    const requestBody = {
      ...skillData,
      id: skillId
    };
    console.log('Request body:', requestBody);

    const response = await fetch(url, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      // Try to get the error response body
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      try {
        const errorData = await response.json();
        console.error('Update skill error response:', errorData);
        errorMessage = errorData.message || errorData.error || errorMessage;
      } catch (parseError) {
        console.error('Could not parse error response:', parseError);
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    console.log(`Skill ${skillId} updated successfully:`, data);
    return { success: true, data: data };
  } catch (error) {
    console.error('Error updating skill:', error);
    return { success: false, error: error.message };
  }
};
