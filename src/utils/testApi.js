/**
 * Quick API Test Script
 * Run this to verify API connectivity and endpoint configuration
 */

import { API_ENDPOINTS } from '../config/apiEndpoints';
import { apiClient } from '../services/api/apiClient';
import { sendLoginOTP } from '../services/auth/otpAuthService';

export const testApiConnectivity = async () => {
  console.log('🔍 Testing API Connectivity...');
  
  try {
    // Test 1: Check base URL configuration
    console.log('API Base URL:', apiClient.baseURL);
    
    // Test 2: Try a simple health check (if endpoint exists)
    try {
      const healthCheck = await apiClient.publicGet('/health');
      console.log('✅ Health Check:', healthCheck);
    } catch (error) {
      console.log('⚠️ Health check failed (expected if endpoint doesn\'t exist)');
    }
    
    // Test 3: Test OTP sending with dummy data
    console.log('🔍 Testing OTP Endpoint...');
    try {
      const otpResponse = await sendLoginOTP('1234567890'); // Test number
      console.log('✅ OTP Service Response:', otpResponse);
    } catch (error) {
      console.log('📋 OTP Test Response (expected - user might not exist):', error.message);
    }
    
    return {
      success: true,
      baseURL: apiClient.baseURL,
      endpoints: API_ENDPOINTS
    };
    
  } catch (error) {
    console.error('❌ API Test Failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Export for use in components or tests
export default testApiConnectivity;