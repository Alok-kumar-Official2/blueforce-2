import { GOOGLE_WEB_CLIENT_ID, API_BASE_URL } from '../config/api';

/**
 * Debug Google OAuth Configuration
 * Run this to check if your Google OAuth setup is correct
 */
export const debugGoogleOAuthConfig = () => {
  console.log('🔍 Google OAuth Configuration Debug');
  console.log('=====================================');
  
  // Check environment variables
  console.log('📋 Environment Variables:');
  console.log('GOOGLE_WEB_CLIENT_ID:', GOOGLE_WEB_CLIENT_ID ? '✅ Set' : '❌ Missing');
  console.log('API_BASE_URL:', API_BASE_URL ? '✅ Set' : '❌ Missing');
  
  if (GOOGLE_WEB_CLIENT_ID) {
    console.log('Client ID (first 20 chars):', GOOGLE_WEB_CLIENT_ID.substring(0, 20) + '...');
  }
  
  if (API_BASE_URL) {
    console.log('API Base URL:', API_BASE_URL);
  }
  
  console.log('=====================================');
  
  return {
    hasClientId: !!GOOGLE_WEB_CLIENT_ID,
    hasApiUrl: !!API_BASE_URL,
    clientId: GOOGLE_WEB_CLIENT_ID,
    apiUrl: API_BASE_URL
  };
};

/**
 * Test backend endpoint availability
 */
export const testBackendEndpoint = async () => {
  try {
    console.log('🧪 Testing backend endpoint...');
    
    const response = await fetch(`${API_BASE_URL}/auth/jobseeker/google-access-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        access_token: 'test_token',
        user_info: {
          email: 'test@example.com',
          name: 'Test User'
        }
      }),
    });
    
    console.log('Response status:', response.status);
    
    if (response.status === 404) {
      console.log('❌ Backend endpoint not found');
      console.log('💡 You need to implement the /auth/jobseeker/google-access-token endpoint');
      return { available: false, error: 'Endpoint not found' };
    }
    
    if (response.status === 400 || response.status === 401) {
      console.log('✅ Backend endpoint exists (expected error with test data)');
      return { available: true, error: 'Expected validation error' };
    }
    
    const data = await response.json();
    console.log('Response data:', data);
    
    return { available: true, data };
    
  } catch (error) {
    console.error('❌ Backend test failed:', error);
    return { available: false, error: error.message };
  }
};

/**
 * Test Google OAuth URL generation
 */
export const testGoogleOAuthUrl = () => {
  try {
    console.log('🧪 Testing Google OAuth URL generation...');
    
    if (!GOOGLE_WEB_CLIENT_ID) {
      throw new Error('Google Client ID not configured');
    }
    
    const redirectUri = 'exp://localhost:8082';
    const params = new URLSearchParams({
      client_id: GOOGLE_WEB_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      access_type: 'offline',
      prompt: 'consent',
    });
    
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    
    console.log('✅ Google OAuth URL generated successfully');
    console.log('🔗 URL (first 100 chars):', authUrl.substring(0, 100) + '...');
    
    return { success: true, url: authUrl };
    
  } catch (error) {
    console.error('❌ Google OAuth URL generation failed:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Run all debug tests
 */
export const runAllDebugTests = async () => {
  console.log('🚀 Running Google OAuth Debug Tests...');
  console.log('=====================================');
  
  // Test 1: Configuration
  const config = debugGoogleOAuthConfig();
  
  // Test 2: Google OAuth URL
  const urlTest = testGoogleOAuthUrl();
  
  // Test 3: Backend endpoint
  const backendTest = await testBackendEndpoint();
  
  console.log('=====================================');
  console.log('📊 Debug Results Summary:');
  console.log('Configuration:', config.hasClientId && config.hasApiUrl ? '✅' : '❌');
  console.log('Google OAuth URL:', urlTest.success ? '✅' : '❌');
  console.log('Backend Endpoint:', backendTest.available ? '✅' : '❌');
  
  if (!config.hasClientId || !config.hasApiUrl || !urlTest.success || !backendTest.available) {
    console.log('');
    console.log('🔧 Issues Found - See logs above for details');
    console.log('💡 Check the implementation guide for solutions');
  } else {
    console.log('');
    console.log('🎉 All tests passed! Google OAuth should work.');
  }
  
  return {
    config,
    urlTest,
    backendTest,
    allPassed: config.hasClientId && config.hasApiUrl && urlTest.success && backendTest.available
  };
};
