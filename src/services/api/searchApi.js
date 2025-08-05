// Elasticsearch-powered Search API Services
import { API_BASE_URL } from '../../config/api';
import { getToken } from '../../utils/secureStore';

const API_BASE = API_BASE_URL;

// Helper function for authenticated API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = await getToken();

  if (!token) {
    throw new Error('No authentication token found. Please login again.');
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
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

/**
 * Advanced Job Search using Elasticsearch
 * Supports full-text search, filters, sorting, and aggregations
 */
export const searchJobs = async (searchParams) => {
  try {
    const {
      query = '',
      location = '',
      jobType = [],
      salaryRange = {},
      experience = '',
      skills = [],
      company = '',
      datePosted = '',
      page = 1,
      limit = 10,
      sortBy = 'relevance',
      sortOrder = 'desc'
    } = searchParams;

    const searchPayload = {
      query: {
        bool: {
          must: [],
          filter: [],
          should: []
        }
      },
      sort: [],
      from: (page - 1) * limit,
      size: limit,
      aggs: {
        locations: {
          terms: { field: 'location.keyword', size: 10 }
        },
        companies: {
          terms: { field: 'company.keyword', size: 10 }
        },
        job_types: {
          terms: { field: 'employment_type.keyword', size: 10 }
        },
        salary_ranges: {
          histogram: { field: 'salary_max', interval: 10000 }
        }
      }
    };

    // Full-text search query
    if (query) {
      searchPayload.query.bool.must.push({
        multi_match: {
          query: query,
          fields: [
            'title^3',
            'description^2',
            'requirements',
            'skills',
            'company^2'
          ],
          type: 'best_fields',
          fuzziness: 'AUTO'
        }
      });
    }

    // Location filter
    if (location) {
      searchPayload.query.bool.filter.push({
        match: {
          'location': location
        }
      });
    }

    // Job type filter
    if (jobType.length > 0) {
      searchPayload.query.bool.filter.push({
        terms: {
          'employment_type.keyword': jobType
        }
      });
    }

    // Salary range filter
    if (salaryRange.min || salaryRange.max) {
      const rangeFilter = { range: { salary_max: {} } };
      if (salaryRange.min) rangeFilter.range.salary_max.gte = salaryRange.min;
      if (salaryRange.max) rangeFilter.range.salary_max.lte = salaryRange.max;
      searchPayload.query.bool.filter.push(rangeFilter);
    }

    // Skills filter
    if (skills.length > 0) {
      searchPayload.query.bool.filter.push({
        terms: {
          'skills.keyword': skills
        }
      });
    }

    // Company filter
    if (company) {
      searchPayload.query.bool.filter.push({
        match: {
          'company': company
        }
      });
    }

    // Date posted filter
    if (datePosted) {
      const dateFilter = {
        range: {
          created_at: {
            gte: datePosted
          }
        }
      };
      searchPayload.query.bool.filter.push(dateFilter);
    }

    // Sorting
    switch (sortBy) {
      case 'date':
        searchPayload.sort.push({ created_at: { order: sortOrder } });
        break;
      case 'salary':
        searchPayload.sort.push({ salary_max: { order: sortOrder } });
        break;
      case 'relevance':
      default:
        searchPayload.sort.push({ _score: { order: 'desc' } });
        break;
    }

    const response = await apiRequest('/search/jobs', {
      method: 'POST',
      body: JSON.stringify(searchPayload),
    });

    return response;
  } catch (error) {
    console.error('Error searching jobs:', error);
    throw error;
  }
};

/**
 * Search Companies using Elasticsearch
 */
export const searchCompanies = async (searchParams) => {
  try {
    const {
      query = '',
      industry = [],
      location = '',
      size = [],
      page = 1,
      limit = 10
    } = searchParams;

    const searchPayload = {
      query: {
        bool: {
          must: [],
          filter: []
        }
      },
      from: (page - 1) * limit,
      size: limit
    };

    if (query) {
      searchPayload.query.bool.must.push({
        multi_match: {
          query: query,
          fields: ['name^3', 'description^2', 'industry'],
          fuzziness: 'AUTO'
        }
      });
    }

    if (industry.length > 0) {
      searchPayload.query.bool.filter.push({
        terms: { 'industry.keyword': industry }
      });
    }

    if (location) {
      searchPayload.query.bool.filter.push({
        match: { 'location': location }
      });
    }

    if (size.length > 0) {
      searchPayload.query.bool.filter.push({
        terms: { 'company_size.keyword': size }
      });
    }

    const response = await apiRequest('/search/companies', {
      method: 'POST',
      body: JSON.stringify(searchPayload),
    });

    return response;
  } catch (error) {
    console.error('Error searching companies:', error);
    throw error;
  }
};

/**
 * Auto-complete/Suggestions using Elasticsearch
 */
export const getSearchSuggestions = async (query, type = 'jobs') => {
  try {
    const response = await apiRequest(`/search/suggestions?q=${encodeURIComponent(query)}&type=${type}`);
    return response;
  } catch (error) {
    console.error('Error getting search suggestions:', error);
    throw error;
  }
};

/**
 * Get search analytics and popular searches
 */
export const getSearchAnalytics = async () => {
  try {
    const response = await apiRequest('/search/analytics');
    return response;
  } catch (error) {
    console.error('Error getting search analytics:', error);
    throw error;
  }
};

/**
 * Save search query for analytics
 */
export const saveSearchQuery = async (query, filters, results_count) => {
  try {
    const response = await apiRequest('/search/save-query', {
      method: 'POST',
      body: JSON.stringify({
        query,
        filters,
        results_count,
        timestamp: new Date().toISOString()
      }),
    });
    return response;
  } catch (error) {
    console.error('Error saving search query:', error);
    // Don't throw error for analytics - it's not critical
  }
};
