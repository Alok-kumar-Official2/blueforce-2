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

    console.log('Fetching jobs with params:', params);

    const response = await API.get('/jobs', { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || [];
  } catch (error) {
    console.error('Get jobs error:', error.response?.data || error.message);

    // If it's a pagination error and we're not on page 1, try without pagination
    if (page > 1 && (
      error.response?.data?.details?.includes('range not satisfiable') ||
      error.response?.data?.error?.includes('range not satisfiable') ||
      error.message?.includes('range not satisfiable')
    )) {
      console.log('Pagination not supported, falling back to page 1');
      return []; // Return empty array to indicate no more pages
    }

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

    console.log('Search jobs with params:', params);

    const response = await API.get(`/jobs/search`, { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || response.data || [];
  } catch (error) {
    console.error('Search API error:', error.response?.data || error.message);

    // Handle specific validation errors
    if (error.response?.status === 400) {
      const errorData = error.response.data;
      if (errorData?.error?.includes('at least 2 characters')) {
        console.warn('Search term too short, returning empty results');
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

    console.log('Advanced filter params being sent to API:', params);

    // Try the advanced filter endpoint first
    try {
      const response = await API.get('/jobs', { params });
      console.log('Advanced filter API response status:', response.status);

      // Handle the API response structure
      const result = response.data;
      console.log('Advanced filter API result structure:', {
        hasSuccess: !!result?.success,
        hasData: !!result?.data,
        dataType: Array.isArray(result?.data) ? 'array' : typeof result?.data,
        dataLength: Array.isArray(result?.data) ? result.data.length : 'N/A'
      });

      if (result?.success && Array.isArray(result.data)) {
        console.log('Advanced filter successful:', result.data.length, 'jobs found');
        return result.data;
      }

      // Fallback for different response structures
      const jobs = result?.data || result || [];
      if (Array.isArray(jobs)) {
        console.log('Advanced filter successful (fallback):', jobs.length, 'jobs found');
        return jobs;
      }

      console.warn('Advanced filter returned non-array data:', typeof jobs);
      return [];

    } catch (apiError) {
      console.error('Advanced filter API call failed:', apiError.response?.data || apiError.message);

      // If advanced filtering fails, try basic search with available params
      if (filters.title || filters.location) {
        console.log('Falling back to basic search');
        return await searchJobs(filters.title || '', filters.location || '');
      }

      throw apiError;
    }

  } catch (error) {
    console.error('Advanced filter error:', error.response?.data || error.message);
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
      console.warn('Location search requires at least 2 characters');
      return [];
    }

    console.log('Attempting location search for:', trimmedLocation);

    // First try the dedicated location search endpoint
    try {
      const locationParams = {
        q: trimmedLocation,
        page,
        limit,
      };

      console.log('Trying location search endpoint with params:', locationParams);
      const locationResponse = await API.get('/jobs/locations/search', { params: locationParams });

      // Handle the API response structure
      const locationResult = locationResponse.data;
      if (locationResult?.success && Array.isArray(locationResult.data)) {
        console.log('Location search successful:', locationResult.data.length, 'jobs found');
        return locationResult.data;
      }

      // Fallback for different response structures
      const locationJobs = locationResult?.data || locationResult || [];
      if (Array.isArray(locationJobs) && locationJobs.length > 0) {
        console.log('Location search successful (fallback):', locationJobs.length, 'jobs found');
        return locationJobs;
      }
    } catch (locationError) {
      console.warn('Location search endpoint failed:', locationError.response?.data || locationError.message);
    }

    // Fallback to regular search API with location parameter
    console.log('Falling back to regular search API with location');
    const searchParams = {
      location: trimmedLocation,
      page,
      limit,
    };

    console.log('Fallback search params:', searchParams);
    const searchResponse = await API.get('/jobs/search', { params: searchParams });

    // Handle the API response structure
    const searchResult = searchResponse.data;
    if (searchResult?.success && Array.isArray(searchResult.data)) {
      console.log('Fallback search successful:', searchResult.data.length, 'jobs found');
      return searchResult.data;
    }

    // Final fallback for different response structures
    const searchJobs = searchResult?.data || searchResult || [];
    console.log('Final fallback result:', Array.isArray(searchJobs) ? searchJobs.length : 'not array', 'jobs');
    return Array.isArray(searchJobs) ? searchJobs : [];

  } catch (error) {
    console.error('All location search methods failed:', error.response?.data || error.message);

    // Handle specific error cases
    if (error.response?.status === 400) {
      const errorData = error.response.data;
      if (errorData?.error?.includes('at least 2 characters')) {
        console.warn('Location search term too short, returning empty results');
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

    console.log('Filter params being sent:', params);

    const response = await API.get('/jobs/filter', { params });

    // Handle the new API response structure
    const result = response.data;
    if (result?.success && Array.isArray(result.data)) {
      return result.data;
    }

    // Fallback for old structure
    return response.data?.data || response.data;
  } catch (error) {
    console.error('Filter error:', error.response?.data || error.message);

    // Re-throw with more specific error info
    const errorMessage = error.response?.data?.error || error.response?.data?.message || error.message;
    throw new Error(errorMessage);
  }
};



