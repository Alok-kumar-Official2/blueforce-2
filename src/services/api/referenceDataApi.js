// Reference Data API Services
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

// Helper function for public API requests (no auth required)
const publicApiRequest = async (endpoint) => {
  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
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
  } catch (error) {
    console.error(`Error fetching ${endpoint}:`, error);
    throw error;
  }
};

// Get all industries
export const getIndustries = async () => {
  try {
    const response = await publicApiRequest('/public/industries');
    return response;
  } catch (error) {
    console.error('Error fetching industries:', error);
    throw error;
  }
};

// Get all employment types
export const getEmploymentTypes = async () => {
  try {
    const response = await publicApiRequest('/public/employment-types');
    return response;
  } catch (error) {
    console.error('Error fetching employment types:', error);
    throw error;
  }
};

// Get all departments
export const getDepartments = async () => {
  try {
    const response = await publicApiRequest('/public/departments');
    return response;
  } catch (error) {
    console.error('Error fetching departments:', error);
    throw error;
  }
};

// Get all educational qualifications
export const getEducationalQualifications = async () => {
  try {
    const response = await publicApiRequest('/public/educational-qualifications');
    return response;
  } catch (error) {
    console.error('Error fetching educational qualifications:', error);
    throw error;
  }
};

// Get work options (work modes and shifts)
export const getWorkOptions = async () => {
  try {
    const response = await publicApiRequest('/public/work-options');
    return response;
  } catch (error) {
    console.error('Error fetching work options:', error);
    throw error;
  }
};

// Get all reference data at once
export const getAllReferenceData = async () => {
  try {
    const [
      industriesData,
      employmentTypesData,
      departmentsData,
      educationalQualificationsData,
      workOptionsData
    ] = await Promise.all([
      getIndustries(),
      getEmploymentTypes(),
      getDepartments(),
      getEducationalQualifications(),
      getWorkOptions()
    ]);

    const referenceData = {
      industries: industriesData.industries || [],
      employmentTypes: employmentTypesData.employment_types || [],
      departments: departmentsData.departments || [],
      educationalQualifications: educationalQualificationsData.educational_qualifications || [],
      workModes: workOptionsData.work_modes || [],
      workShifts: workOptionsData.work_shifts || [],
    };

    return referenceData;
  } catch (error) {
    console.error('Error fetching all reference data:', error);
    throw error;
  }
};

export default {
  getIndustries,
  getEmploymentTypes,
  getDepartments,
  getEducationalQualifications,
  getWorkOptions,
  getAllReferenceData,
};
