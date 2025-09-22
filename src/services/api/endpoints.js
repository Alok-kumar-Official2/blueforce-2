// API Endpoints configuration
import { API_BASE_URL } from '../../config/api';

const API_BASE = API_BASE_URL;

export const endpoints = {
  // Auth endpoints
  auth: {
    register: `${API_BASE}/auth/jobseeker/register`,
    login: `${API_BASE}/auth/jobseeker/login`,
    logout: `${API_BASE}/auth/jobseeker/logout`,
    refresh: `${API_BASE}/auth/refresh`,
  },

  // Job endpoints
  jobs: {
    list: `${API_BASE}/jobs`,
    search: `${API_BASE}/jobs/search`,
    details: (id) => `${API_BASE}/jobs/${id}`,
    apply: (id) => `${API_BASE}/jobs/${id}/apply`,
    applications: `${API_BASE}/jobs/applications`,
  },

  // Jobseeker endpoints
  jobseeker: {
    profile: `${API_BASE}/jobseeker/profile`,
    applications: `${API_BASE}/jobseeker/applications`,
    preferences: `${API_BASE}/jobseeker/profile/preferences`,
  },

  // User endpoints (legacy - keeping for compatibility)
  user: {
    profile: `${API_BASE}/jobseeker/profile`,
    update: `${API_BASE}/jobseeker/profile`,
    preferences: `${API_BASE}/jobseeker/profile/preferences`,
  },
  
  // Organization endpoints
  organizations: {
    list: `${API_BASE}/organizations`,
    details: (id) => `${API_BASE}/organizations/${id}`,
  },

  // Employer endpoints
  employer: {
    jobs: {
      create: `${API_BASE}/employer/jobs`,
      list: `${API_BASE}/employer/jobs`,
      details: (id) => `${API_BASE}/employer/jobs/${id}`,
      update: (id) => `${API_BASE}/employer/jobs/${id}`,
      delete: (id) => `${API_BASE}/employer/jobs/${id}`,
    },
  },
};

export default endpoints;
