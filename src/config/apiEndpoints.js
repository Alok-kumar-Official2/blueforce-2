// API Endpoints Configuration
import { API_BASE_URL } from './api';

export const API_ENDPOINTS = {
  // Worker (Employee/Jobseeker)
  WORKER_REGISTER: "/auth/jobseeker/send-registration-otp",
  WORKER_REGISTER_VERIFY: "/auth/jobseeker/verify-registration-otp",
  WORKER_LOGIN: "/auth/jobseeker/send-login-otp",
  WORKER_LOGIN_VERIFY: "/auth/jobseeker/verify-login-otp",

  WORKER_PROFILE: "/jobseeker/profile",
  WORKER_EDUCATION: "/jobseeker/profile/education",
  WORKER_EXPERIENCE: "/jobseeker/profile/workexperience",
  WORKER_SKILLS: "/jobseeker/profile/skills",
  WORKER_RESUME: "/jobseeker/upload/resume",
  WORKER_PROFILE_PHOTO: "/jobseeker/upload/profile-photo",
  WORKER_CERTIFICATE: "/jobseeker/profile/certifications",
  WORKER_LOGOUT: "/auth/jobseeker/logout",
  WORKER_JOB_APPLICATION: '/jobseeker/applications',
  WORKER_PERSONAL_INFO: "/jobseeker/profile/personal-info",
  WORKER_AADHAR: '/jobseeker/upload/aadhar',
  WORKER_PAN: '/jobseeker/upload/pan',

  // Employer
  EMPLOYER_JOBS: "/employer/jobs",
  EMPLOYER_REGISTER: "/auth/org/send-registration-otp",
  EMPLOYER_REGISTER_VERIFY: "/auth/org/verify-registration-otp",
  EMPLOYER_LOGIN: "/auth/org/send-login-otp",
  EMPLOYER_LOGIN_VERIFY: "/auth/org/verify-login-otp",
  EMPLOYER_LOGOUT: "/auth/org/logout",
  EMPLOYER_PROFILE: "/employer/profile",
  EMPLOYER_UPLOAD_LOGO: "/employer/upload/company-logo",
  EMPLOYER_UPLOAD_DOCUMENT: "/employer/upload/document",
  EMPLOYER_REGISTRATION_INDUSTRIES: "/public/industries",
  EMPLOYER_ANALYTICS: "/employer/dashboard/analytics?period=30",
  EMPLOYER_OVERVIEW: "/employer/dashboard/overview",
  EMPLOYER_APPLICATION_LIST: '/employer/applications',
  EMPLOYER_APPLICATION_STATUS: "/employer/applications",
  EMPLOYER_APPLICATION_UPDATE_STATUS: "/employer/applications",
  EMPLOYER_APPLICATION_DETAILS: "/employer/applications",
  EMPLOYER_PROFILE_PHOTO: '/employer/upload/company-logo',
  EMPLOYER_PAN: '/employer/upload/pan',
  EMPLOYER_AADHAR: '/employer/upload/aadhar',
  EMPLOYER_REGISTRATION: '/employer/upload/company-registration',
  EMPLOYER_GST: '/employer/upload/gst',
  EMPLOYER_SEARCH_JOBSEEKERS: '/employer/search-jobseekers',

  // Logout endpoints
  JOBSEEKER_LOGOUT: '/auth/jobseeker/logout',
  ORG_LOGOUT: '/auth/org/logout',

  // Jobs
  JOBS: "/jobs",

  // Other
  LOCATION: '/public/locations',
  PUBLIC_COMPANIES: '/public/organizations',
  COMPANY_DETAILS: '/public/organizations', // GET by ID
  PUBLIC_INDUSTRIES: '/public/industries',

  // OTP
  SEND_WHATSAPP_OTP: '/otp/send-whatsapp',
  VERIFY_OTP: '/auth/jobseeker/login',

  // Messages
  GET_ALL_CONVERSATION: '/chat/conversations',
  CREATE_NEW_CONVERSATION: '/chat/conversations',
  GET_CHAT_STATS: '/chat/conversations/stats',
  GET_MESSAGES: '/chat/conversations/{{conversation_id}}/messages?page=1&limit=50',
  SEND_MESSAGE: '/chat/conversations/{{conversation_id}}/messages',
  SEND_FILE_MESSAGE: '/chat/conversations/{{conversation_id}}/messages',
  MARK_AS_READ: '/chat/conversations/{{conversation_id}}/read'
};

// Helper function to get full URL
export const getApiUrl = (endpoint) => {
  return `${API_BASE_URL}${endpoint}`;
};

// Helper function to replace template variables in endpoints
export const formatEndpoint = (endpoint, variables = {}) => {
  let formattedEndpoint = endpoint;
  Object.keys(variables).forEach(key => {
    formattedEndpoint = formattedEndpoint.replace(`{{${key}}}`, variables[key]);
  });
  return formattedEndpoint;
};
