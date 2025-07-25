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
    const response = await API.get('/jobs', {
      params: {
        page,
        limit: 10,
        search: searchQuery,
        type: jobType,
      },
    });
    return response.data?.data || [];
  } catch (error) {
    throw error;
  }
};

export const searchJobs = async (title = '', region = '') => {
  try {
    const response = await API.get(`/jobs/search`, {
      params: {
        title,
        region,
      },
    });
    return response.data.data || [];
  } catch (error) {
    console.error('Search API error:', error);
    throw error;
  }
};


// /api/jobService.js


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
    
    // Try using salary_min/salary_max instead of pay_min/pay_max
    if (pay_min && pay_min.trim() !== '') params.salary_min = pay_min;
    if (pay_max && pay_max.trim() !== '') params.salary_max = pay_max;
    if (posted_after && posted_after.trim() !== '') params.posted_after = posted_after;
    if (work_type && work_type.trim() !== '') params.work_type = work_type;
    if (work_mode && work_mode.trim() !== '') params.work_mode = work_mode;
    if (department && department.trim() !== '') params.department = department;
    if (work_shift && work_shift.trim() !== '') params.work_shift = work_shift;
    if (industry && industry.trim() !== '') params.industry = industry;
    
    params.page = page;
    params.per_page = 10;

    // console.log('Clean params being sent:', params);

    const response = await API.get('/jobs/filter', { params });
    // console.log('Filter API response:', response.data);
    return response.data?.data || response.data;
  } catch (error) {
    // console.error('Filter error:', error.response?.data || error.message);
    throw error;
  }
};



