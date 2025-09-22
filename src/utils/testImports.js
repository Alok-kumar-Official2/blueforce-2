// Test file to verify imports work correctly
import { apiClient } from '../services/api/apiClient';
import { API_ENDPOINTS } from '../config/apiEndpoints';

console.log('✅ Import test successful');
console.log('apiClient:', typeof apiClient);
console.log('API_ENDPOINTS:', typeof API_ENDPOINTS);
console.log('Sample endpoint:', API_ENDPOINTS.WORKER_PROFILE);

export const testImports = () => {
  return {
    apiClient: !!apiClient,
    endpoints: !!API_ENDPOINTS,
    workerProfile: API_ENDPOINTS.WORKER_PROFILE
  };
};
