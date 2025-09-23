// Public API Service - No authentication required
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

// Helper function for public API requests
const publicApiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    let errorData;
    try {
      errorData = await response.json();
    } catch (parseError) {
      errorData = {};
    }

    const errorMessage = errorData.message ||
                        errorData.error ||
                        errorData.details ||
                        `HTTP ${response.status}: ${response.statusText}`;

    throw new Error(errorMessage);
  }

  return response.json();
};

// Get all industries
export const getIndustries = async () => {
  try {
    console.log('Fetching industries from API...');
    
    const response = await publicApiRequest('/public/industries');
    
    console.log('Industries response:', response);
    return response;
  } catch (error) {
    console.error('Error fetching industries:', error);
    throw error;
  }
};

export default {
  getIndustries,
};
