/**
 * API Configuration Status Check
 * Use this to verify all services are properly configured
 */

import { API_BASE_URL } from '../config/api';
import { API_ENDPOINTS } from '../config/apiEndpoints';
import { apiClient } from '../services/api/apiClient';

export const checkApiStatus = () => {
  console.log('📋 API Configuration Status:');
  console.log('================================');
  
  // 1. Base URL Check
  console.log('🌐 API Base URL:', API_BASE_URL);
  console.log('🔧 API Client Base URL:', apiClient.baseURL);
  console.log('✅ URLs Match:', API_BASE_URL === apiClient.baseURL);
  
  // 2. Key Endpoints Check
  console.log('\n📡 Key Endpoints:');
  console.log('- Jobseeker Login:', API_ENDPOINTS.WORKER_LOGIN);
  console.log('- Jobseeker Login Verify:', API_ENDPOINTS.WORKER_LOGIN_VERIFY);
  console.log('- Employer Login:', API_ENDPOINTS.EMPLOYER_LOGIN);
  console.log('- Profile:', API_ENDPOINTS.WORKER_PROFILE);
  
  // 3. Full URLs
  console.log('\n🔗 Full URLs:');
  console.log('- Login:', `${API_BASE_URL}${API_ENDPOINTS.WORKER_LOGIN}`);
  console.log('- Register:', `${API_BASE_URL}${API_ENDPOINTS.WORKER_REGISTER}`);
  
  return {
    baseURL: API_BASE_URL,
    clientBaseURL: apiClient.baseURL,
    urlsMatch: API_BASE_URL === apiClient.baseURL,
    endpoints: API_ENDPOINTS
  };
};

export default checkApiStatus;