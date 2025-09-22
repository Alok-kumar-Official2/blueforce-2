import { API_BASE_URL } from '../../config/api';
import { getToken } from '../../utils/secureStore';

/**
 * Employer Profile Service
 * Handles employer profile get/update operations matching the provided API specifications
 */

const getAuthHeaders = async () => {
  const token = await getToken();
  return {
    'Content-Type': 'application/json',
    'Authorization': token ? `Bearer ${token}` : '',
  };
};

/**
 * Get employer profile data
 * Endpoint: GET {{base_url}}/employer/profile
 * Returns complete employer profile with all nested data
 */
export const getEmployerProfile = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/employer/profile`, {
      method: 'GET',
      headers: await getAuthHeaders(),
    });

    const result = await response.json();
    
    if (!response.ok) {
      // Handle token expiration specifically
      if (response.status === 401 || response.status === 403) {
        const error = new Error('Session expired. Please login again.');
        error.code = 'TOKEN_EXPIRED';
        error.status = response.status;
        throw error;
      }
      throw new Error(result.error || result.message || 'Failed to fetch employer profile');
    }

    return result;
  } catch (error) {
    console.error('Get employer profile error:', error);
    throw error;
  }
};

/**
 * Update employer profile data
 * Endpoint: PUT {{base_url}}/employer/profile
 * Supports partial updates - only send fields you want to update
 * 
 * @param {Object} profileData - Profile data to update
 * @param {string} profileData.name - Company name
 * @param {string} profileData.legal_name - Legal company name
 * @param {string} profileData.industry_code_fk - Industry code
 * @param {number} profileData.size - Company size (employee count)
 * @param {boolean} profileData.is_agency - Whether company is an agency
 * @param {string} profileData.website - Company website URL
 * @param {string} profileData.description - Company description
 * @param {number} profileData.founded_year - Year company was founded
 * @param {string} profileData.email - Contact email
 * @param {string} profileData.phone - Contact phone
 * @param {string} profileData.contactPerson - Contact person name
 * @param {string} profileData.line_1 - Address line 1
 * @param {string} profileData.line_2 - Address line 2
 * @param {string} profileData.city - City (required if updating address)
 * @param {string} profileData.state - State
 * @param {string} profileData.country_code - Country code
 * @param {string} profileData.postal_code - Postal code
 * @param {string} profileData.address - Alternative address field
 */
export const updateEmployerProfile = async (profileData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/employer/profile`, {
      method: 'PUT',
      headers: await getAuthHeaders(),
      body: JSON.stringify(profileData),
    });

    const result = await response.json();
    
    if (!response.ok) {
      // Handle token expiration specifically
      if (response.status === 401 || response.status === 403) {
        const error = new Error('Session expired. Please login again.');
        error.code = 'TOKEN_EXPIRED';
        error.status = response.status;
        throw error;
      }
      throw new Error(result.error || result.message || 'Failed to update employer profile');
    }

    return result;
  } catch (error) {
    console.error('Update employer profile error:', error);
    throw error;
  }
};

/**
 * Get valid industry codes
 * Helper function to get list of valid industry codes for validation
 */
export const getIndustryCodes = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/public/industries`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json();
    
    if (!response.ok) {
      throw new Error(result.error || result.message || 'Failed to fetch industry codes');
    }

    return result.data || result;
  } catch (error) {
    console.error('Get industry codes error:', error);
    throw error;
  }
};

/**
 * Validate profile update payload
 * Helper function to validate profile data before sending to API
 */
export const validateProfileUpdate = (profileData) => {
  const errors = [];
  
  // If updating address fields, city is required
  const addressFields = ['line_1', 'line_2', 'city', 'state', 'country_code', 'postal_code', 'address'];
  const hasAddressUpdate = addressFields.some(field => profileData.hasOwnProperty(field));
  
  if (hasAddressUpdate && (!profileData.city || profileData.city.trim() === '')) {
    errors.push('City is required when updating address fields');
  }
  
  // Validate email format if provided
  if (profileData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileData.email)) {
    errors.push('Invalid email format');
  }
  
  // Validate website URL format if provided
  if (profileData.website && !/^https?:\/\/.+/.test(profileData.website)) {
    errors.push('Website must be a valid URL starting with http:// or https://');
  }
  
  // Validate company size is positive number if provided
  if (profileData.size !== undefined && (isNaN(profileData.size) || profileData.size < 0)) {
    errors.push('Company size must be a positive number');
  }
  
  // Validate founded year is reasonable if provided
  const currentYear = new Date().getFullYear();
  if (profileData.founded_year && (isNaN(profileData.founded_year) || profileData.founded_year < 1800 || profileData.founded_year > currentYear)) {
    errors.push(`Founded year must be between 1800 and ${currentYear}`);
  }
  
  return errors;
};

/**
 * Format profile data for API
 * Helper function to ensure data types are correct before sending
 */
export const formatProfileData = (profileData) => {
  const formatted = { ...profileData };
  
  // Ensure numeric fields are numbers
  if (formatted.size !== undefined) {
    formatted.size = parseInt(formatted.size, 10) || 0;
  }
  
  if (formatted.founded_year !== undefined) {
    formatted.founded_year = parseInt(formatted.founded_year, 10) || null;
  }
  
  // Ensure boolean fields are booleans
  if (formatted.is_agency !== undefined) {
    formatted.is_agency = Boolean(formatted.is_agency);
  }
  
  // Trim string fields
  const stringFields = [
    'name', 'legal_name', 'industry_code_fk', 'website', 'description',
    'email', 'phone', 'contactPerson', 'line_1', 'line_2', 'city',
    'state', 'country_code', 'postal_code', 'address'
  ];
  
  stringFields.forEach(field => {
    if (formatted[field] && typeof formatted[field] === 'string') {
      formatted[field] = formatted[field].trim();
    }
  });
  
  return formatted;
};

/**
 * Parse employer profile response
 * Helper function to parse and structure the API response
 */
export const parseEmployerProfile = (apiResponse) => {
  try {
    // Handle both direct response and wrapped response
    const profileData = apiResponse.data || apiResponse;
    
    return {
      // Organization basic data
      id: profileData.id,
      tenant_id_fk: profileData.tenant_id_fk,
      name: profileData.name || '',
      legal_name: profileData.legal_name || '',
      industry_code_fk: profileData.industry_code_fk || '',
      size: profileData.size || 0,
      external_id: profileData.external_id,
      is_agency: profileData.is_agency || false,
      created_at: profileData.created_at,
      updated_at: profileData.updated_at,
      deleted_at: profileData.deleted_at,
      userRole: profileData.userRole || 'employer',
      userPermissions: profileData.userPermissions || [],
      
      // Company info (nested structure)
      companyInfo: profileData.companyInfo || {},
      
      // Statistics and metrics
      hired: profileData.hired || 0,
      rating: profileData.rating || 0,
      companyProfileViews: profileData.companyProfileViews || 0,
      candidateFollows: profileData.candidateFollows || 0,
      
      // Documents
      documents: profileData.documents || {},
      
      // Statistics object
      statistics: profileData.statistics || {
        jobs: {
          total: 0,
          active: 0,
          jobApplications: 0
        }
      },
      
      // Verification status
      verification_status: profileData.verification_status || {
        documents_complete: false,
        verified: false,
        is_verified: false
      },
      
      // Settings
      settings: profileData.settings || {
        is_visible: 'public',
        is_contact_visible: true
      }
    };
  } catch (error) {
    console.error('Error parsing employer profile:', error);
    return null;
  }
};

export default {
  getEmployerProfile,
  updateEmployerProfile,
  getIndustryCodes,
  validateProfileUpdate,
  formatProfileData,
  parseEmployerProfile,
};