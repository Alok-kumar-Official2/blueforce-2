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
    profile: `${API_BASE}/jobseeker/profile`,
  },
  
  // Job endpoints
  jobs: {
    list: `${API_BASE}/jobs`,
    search: `${API_BASE}/jobs/search`,
    details: (id) => `${API_BASE}/jobs/${id}`,
    apply: (id) => `${API_BASE}/jobs/${id}/apply`,
    applications: `${API_BASE}/jobs/applications`,
  },
  
  // User endpoints
  user: {
    profile: `${API_BASE}/user/profile`,
    update: `${API_BASE}/user/profile`,
    preferences: `${API_BASE}/user/preferences`,
  },
  
  // Organization endpoints
  organizations: {
    list: `${API_BASE}/organizations`,
    details: (id) => `${API_BASE}/organizations/${id}`,
  },
};

export default endpoints;
