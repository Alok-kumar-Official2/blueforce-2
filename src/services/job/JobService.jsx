import axios from 'axios';
import { API_BASE_URL } from '../../config/api';

const API = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getAllJobs = async (page = 1, searchQuery = '', jobType = '') => {
  try {
    // Build params object, only include non-empty values
    const params = {};

    // Only include search if it has a value
    if (searchQuery && searchQuery.trim()) {
      params.search = searchQuery.trim();
    }

    // Only include type if it has a value
    if (jobType && jobType.trim()) {
      params.type = jobType.trim();
    }

    // Try with pagination first
    if (page && page > 1) {
      params.page = page;
    }

    const response = await API.get('/jobs', { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || [];
  } catch (error) {
    // If it's a pagination error and we're not on page 1, try without pagination
    if (page > 1 && (
      error.response?.data?.details?.includes('range not satisfiable') ||
      error.response?.data?.error?.includes('range not satisfiable') ||
      error.message?.includes('range not satisfiable')
    )) {
      return []; // Return empty array to indicate no more pages
    }

    // Re-throw with more specific error info
    const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errorMessage);
  }
};

export const getJobById = async (jobId) => {
  try {
    const response = await API.get(`/jobs/${jobId}`);

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && result.data) {
      return result.data;
    }

    // Fallback for old structure
    return response.data || null;
  } catch (error) {
    // Re-throw with more specific error info
    const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errorMessage);
  }
};

export const searchJobs = async (title = '', location = '', page = 1, limit = 10) => {
  try {
    const params = {};

    // Add parameters only if they have values and meet minimum requirements
    const trimmedTitle = title?.trim();
    const trimmedLocation = location?.trim();

    if (trimmedTitle) {
      params.title = trimmedTitle;
    }
    if (trimmedLocation && trimmedLocation.length >= 2) {
      params.location = trimmedLocation;
    }
    if (page) {
      params.page = page;
    }
    if (limit) {
      params.limit = limit;
    }

    const response = await API.get(`/jobs/search`, { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || response.data || [];
  } catch (error) {
    // Handle specific validation errors
    if (error.response?.status === 400) {
      const errorData = error.response.data;
      if (errorData?.error?.includes('at least 2 characters')) {
        return [];
      }
    }

    throw error;
  }
};


// /api/jobService.js


/**
 * Advanced Job Filtering with Multiple Fields
 * Endpoint: {{base_url}}/jobs?page=1&limit=10&title=electrician&location=mumbai&work_mode=office&employment_type=full-time&experience_level=entry&min_salary=30000&max_salary=100000&category=construction&gender=any&is_part_time=false&is_flexible=true&has_incentives=true
 */
export const filterJobsAdvanced = async (filters = {}) => {
  try {
    const params = {
      page: filters.page || 1,
      limit: filters.limit || 10,
    };

    // Add all filter parameters if they have values
    if (filters.title && filters.title.trim()) {
      params.title = filters.title.trim();
    }
    if (filters.location && filters.location.trim()) {
      params.location = filters.location.trim();
    }
    if (filters.work_mode && filters.work_mode.trim()) {
      params.work_mode = filters.work_mode.trim();
    }
    if (filters.employment_type && filters.employment_type.trim()) {
      params.employment_type = filters.employment_type.trim();
    }
    if (filters.experience_level && filters.experience_level.trim()) {
      params.experience_level = filters.experience_level.trim();
    }
    if (filters.min_salary && filters.min_salary.toString().trim()) {
      params.min_salary = filters.min_salary.toString().trim();
    }
    if (filters.max_salary && filters.max_salary.toString().trim()) {
      params.max_salary = filters.max_salary.toString().trim();
    }
    if (filters.category && filters.category.trim()) {
      params.category = filters.category.trim();
    }
    if (filters.gender && filters.gender.trim()) {
      params.gender = filters.gender.trim();
    }
    if (filters.is_part_time !== undefined) {
      params.is_part_time = filters.is_part_time;
    }
    if (filters.is_flexible !== undefined) {
      params.is_flexible = filters.is_flexible;
    }
    if (filters.has_incentives !== undefined) {
      params.has_incentives = filters.has_incentives;
    }

    // Try the advanced filter endpoint first
    try {
      const response = await API.get('/jobs', { params });

      // Handle the API response structure
      const result = response.data;

      if (result?.success && Array.isArray(result.data)) {
        return result.data;
      }

      // Fallback for different response structures
      const jobs = result?.data || result || [];
      if (Array.isArray(jobs)) {
        return jobs;
      }

      return [];

    } catch (apiError) {
      // If advanced filtering fails, try basic search with available params
      if (filters.title || filters.location) {
        return await searchJobs(filters.title || '', filters.location || '');
      }

      throw apiError;
    }

  } catch (error) {
    throw error;
  }
};

/**
 * Search Jobs by Location Only
 * First try the dedicated location endpoint, then fallback to regular search
 */
export const searchJobsByLocation = async (location, page = 1, limit = 10) => {
  try {
    const trimmedLocation = location?.trim();

    // Validate minimum length
    if (!trimmedLocation || trimmedLocation.length < 2) {
      return [];
    }

    // First try the dedicated location search endpoint
    try {
      const locationParams = {
        q: trimmedLocation,
        page,
        limit,
      };

      const locationResponse = await API.get('/jobs/locations/search', { params: locationParams });

      // Handle the API response structure
      const locationResult = locationResponse.data;
      if (locationResult?.success && Array.isArray(locationResult.data)) {
        return locationResult.data;
      }

      // Fallback for different response structures
      const locationJobs = locationResult?.data || locationResult || [];
      if (Array.isArray(locationJobs) && locationJobs.length > 0) {
        return locationJobs;
      }
    } catch (locationError) {
      // Continue to fallback
    }

    // Fallback to regular search API with location parameter
    const searchParams = {
      location: trimmedLocation,
      page,
      limit,
    };

    const searchResponse = await API.get('/jobs/search', { params: searchParams });

    // Handle the API response structure
    const searchResult = searchResponse.data;
    if (searchResult?.success && Array.isArray(searchResult.data)) {
      return searchResult.data;
    }

    // Final fallback for different response structures
    const searchJobs = searchResult?.data || searchResult || [];
    return Array.isArray(searchJobs) ? searchJobs : [];

  } catch (error) {
    // Handle specific error cases
    if (error.response?.status === 400) {
      const errorData = error.response.data;
      if (errorData?.error?.includes('at least 2 characters')) {
        return [];
      }
    }

    // Return empty array instead of throwing to prevent app crashes
    return [];
  }
};

// Legacy filter function - keeping for backward compatibility
export const filterJobs = async (filters = {}) => {
  try {
    const {
      pay_min,
      pay_max,
      posted_after,
      work_type,
      work_mode,
      department,
      work_shift,
      industry,
      page = 1,
    } = filters;

    const params = {};

    // Only add parameters that have values
    if (pay_min && pay_min.toString().trim() !== '') {
      params.salary_min = pay_min.toString().trim();
    }
    if (pay_max && pay_max.toString().trim() !== '') {
      params.salary_max = pay_max.toString().trim();
    }
    if (posted_after && posted_after.toString().trim() !== '') {
      params.posted_after = posted_after.toString().trim();
    }
    if (work_type && work_type.toString().trim() !== '') {
      params.work_type = work_type.toString().trim();
    }
    if (work_mode && work_mode.toString().trim() !== '') {
      params.work_mode = work_mode.toString().trim();
    }
    if (department && department.toString().trim() !== '') {
      params.department = department.toString().trim();
    }
    if (work_shift && work_shift.toString().trim() !== '') {
      params.work_shift = work_shift.toString().trim();
    }
    if (industry && industry.toString().trim() !== '') {
      params.industry = industry.toString().trim();
    }

    // Always include page if valid
    if (page && page > 0) {
      params.page = page;
    }

    const response = await API.get('/jobs/filter', { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || response.data;
  } catch (error) {
    // Re-throw with more specific error info
    const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errorMessage);
  }
};



