// Google OAuth Test Implementation
// This file can be used to test the Google OAuth flow

import { signInWithGoogleSupabase, getCurrentSupabaseSession } from '../services/auth/supabaseGoogleAuth';

/**
 * Test Google OAuth Flow
 * Call this function to test the complete OAuth implementation
 */
export const testGoogleOAuth = async () => {
  try {
    console.log('🧪 Starting Google OAuth test...');

    // Test 1: Check current session
    console.log('📋 Test 1: Checking current session...');
    const currentSession = await getCurrentSupabaseSession();
    console.log('Current session:', currentSession ? 'Found' : 'None');

    // Test 2: Perform Google Sign-In
    console.log('📋 Test 2: Performing Google Sign-In...');
    const result = await signInWithGoogleSupabase();

    if (result.success) {
      console.log('✅ Google OAuth test successful!');
      console.log('📊 Test Results:');
      console.log('  - Backend JWT Token:', result.token ? 'Received' : 'Missing');
      console.log('  - User Data:', result.user ? 'Received' : 'Missing');
      console.log('  - Supabase Session:', result.supabaseSession ? 'Active' : 'Missing');
      
      if (result.user) {
        console.log('👤 User Info:');
        console.log('  - Email:', result.user.email);
        console.log('  - Name:', result.user.name);
        console.log('  - ID:', result.user.id);
      }

      return {
        success: true,
        token: result.token,
        user: result.user,
      };
    } else {
      console.log('❌ Google OAuth test failed');
      return { success: false, error: 'OAuth failed' };
    }
  } catch (error) {
    console.error('❌ Google OAuth test error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Test Backend Token Exchange
 * This tests only the backend communication part
 */
export const testBackendTokenExchange = async (mockSupabaseToken) => {
  try {
    console.log('🧪 Testing backend token exchange...');

    const { API_BASE_URL } = await import('../config/api');

    const response = await fetch(`${API_BASE_URL}/auth/jobseeker/google-oauth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${mockSupabaseToken}`,
      },
      body: JSON.stringify({
        supabase_access_token: mockSupabaseToken,
        supabase_refresh_token: 'mock_refresh_token',
        user_email: 'test@example.com',
        user_name: 'Test User',
        user_avatar: null,
        provider: 'google',
        platform: 'mobile',
      }),
    });

    const result = await response.json();

    if (response.ok && result.token) {
      console.log('✅ Backend token exchange successful');
      console.log('📊 Backend Response:');
      console.log('  - Status:', response.status);
      console.log('  - Token received:', !!result.token);
      console.log('  - User data:', !!result.user);
      return { success: true, result };
    } else {
      console.log('❌ Backend token exchange failed');
      console.log('📊 Backend Response:');
      console.log('  - Status:', response.status);
      console.log('  - Error:', result.message || 'Unknown error');
      return { success: false, error: result.message };
    }
  } catch (error) {
    console.error('❌ Backend token exchange error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Test Environment Configuration
 * Checks if all required environment variables are set
 */
export const testEnvironmentConfig = () => {
  console.log('🧪 Testing environment configuration...');

  const requiredEnvVars = [
    'EXPO_PUBLIC_SUPABASE_URL',
    'EXPO_PUBLIC_SUPABASE_ANON_KEY',
    'EXPO_PUBLIC_API_BASE_URL',
  ];

  const optionalEnvVars = [
    'EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID',
    'EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID',
    'EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID',
  ];

  const results = {
    required: {},
    optional: {},
    allRequiredPresent: true,
  };

  // Check required variables
  requiredEnvVars.forEach(varName => {
    const value = process.env[varName];
    results.required[varName] = !!value;
    if (!value) {
      results.allRequiredPresent = false;
      console.log(`❌ Missing required env var: ${varName}`);
    } else {
      console.log(`✅ Found required env var: ${varName}`);
    }
  });

  // Check optional variables
  optionalEnvVars.forEach(varName => {
    const value = process.env[varName];
    results.optional[varName] = !!value;
    if (!value) {
      console.log(`⚠️ Missing optional env var: ${varName}`);
    } else {
      console.log(`✅ Found optional env var: ${varName}`);
    }
  });

  if (results.allRequiredPresent) {
    console.log('✅ All required environment variables are configured');
  } else {
    console.log('❌ Some required environment variables are missing');
  }

  return results;
};

/**
 * Run All Tests
 * Comprehensive test suite for Google OAuth implementation
 */
export const runAllGoogleOAuthTests = async () => {
  console.log('🚀 Running comprehensive Google OAuth tests...\n');

  // Test 1: Environment Configuration
  console.log('=== Test 1: Environment Configuration ===');
  const envTest = testEnvironmentConfig();
  console.log('');

  if (!envTest.allRequiredPresent) {
    console.log('❌ Cannot proceed with OAuth tests - missing required environment variables');
    return { success: false, error: 'Missing environment variables' };
  }

  // Test 2: Google OAuth Flow
  console.log('=== Test 2: Google OAuth Flow ===');
  const oauthTest = await testGoogleOAuth();
  console.log('');

  // Summary
  console.log('=== Test Summary ===');
  console.log('Environment Config:', envTest.allRequiredPresent ? '✅ Pass' : '❌ Fail');
  console.log('Google OAuth Flow:', oauthTest.success ? '✅ Pass' : '❌ Fail');
  console.log('');

  const overallSuccess = envTest.allRequiredPresent && oauthTest.success;
  console.log('Overall Result:', overallSuccess ? '✅ All tests passed' : '❌ Some tests failed');

  return {
    success: overallSuccess,
    results: {
      environment: envTest,
      oauth: oauthTest,
    },
  };
};
