import { useState, useEffect } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { API_BASE } from '../config/api';
import { useAuth } from '../contexts/AuthContext';

/**
 * Expo Google Sign-In Hook
 * 
 * This hook provides Google OAuth authentication using Expo's auth session
 * which is compatible with Expo managed workflow
 */
export const useExpoGoogleSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();
  const { setUser, setToken } = useAuth();

  // Your Google Web Client ID
  const webClientId = '1077220915596-2d7vvrpn87dc3dgi0g1h8s6too22a1am.apps.googleusercontent.com';

  // Configure Google Auth Request
  const [request, response, promptAsync] = Google.useAuthRequest({
    webClientId: webClientId,
    scopes: ['profile', 'email'],
  });

  // Handle the response when it comes back
  useEffect(() => {
    if (response?.type === 'success') {
      handleGoogleResponse(response);
    } else if (response?.type === 'cancel') {
      setLoading(false);
      console.log('🚫 Google Sign-In cancelled');
    } else if (response?.type === 'error') {
      setLoading(false);
      setError(response.error?.message || 'Google Sign-In failed');
      console.error('❌ Google Sign-In error:', response.error);
    }
  }, [response]);

  /**
   * Handle successful Google response
   */
  const handleGoogleResponse = async (response) => {
    try {
      console.log('📱 Google Auth Success Response:', response);

      // Step 1: Get access token
      const { access_token } = response.params;
      
      if (!access_token) {
        throw new Error('No access token received from Google');
      }

      console.log('🎯 GOOGLE ACCESS TOKEN RECEIVED:');
      console.log('📋 Access Token:', access_token);

      // Step 2: Get user info from Google
      const userInfoResponse = await fetch(
        `https://www.googleapis.com/oauth2/v2/userinfo?access_token=${access_token}`
      );

      if (!userInfoResponse.ok) {
        throw new Error('Failed to fetch user info from Google');
      }

      const userInfo = await userInfoResponse.json();
      
      console.log('👤 Google User Info:', JSON.stringify(userInfo, null, 2));
      console.log('📧 User Email:', userInfo.email);
      console.log('👤 User Name:', userInfo.name);
      console.log('🖼️ User Photo:', userInfo.picture);

      // Step 3: Send to your backend
      console.log('🚀 Sending to backend:', `${API_BASE}/auth/jobseeker/google/mobile`);

      const backendResponse = await fetch(`${API_BASE}/auth/jobseeker/google/mobile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          access_token: access_token,
          user_info: userInfo,
          platform: 'mobile',
        }),
      });

      console.log('📡 Backend Response Status:', backendResponse.status);

      if (!backendResponse.ok) {
        const errorData = await backendResponse.json();
        console.log('❌ Backend Error Response:', errorData);
        throw new Error(errorData.message || 'Backend authentication failed');
      }

      const data = await backendResponse.json();
      console.log('✅ Backend sign-in successful!');
      console.log('🎉 Backend Response Data:', JSON.stringify(data, null, 2));

      // Step 4: Update auth context
      const userData = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        avatar: userInfo.picture,
        provider: 'google',
        verified: true,
      };

      setUser(userData);
      setToken(data.token);

      // Step 5: Navigate to home
      Alert.alert('Welcome!', `Signed in successfully as ${userData.name}`, [
        { 
          text: 'OK', 
          onPress: () => {
            router.push('/(tabs)/Home');
          }
        }
      ]);

      setLoading(false);
      return {
        success: true,
        user: userData,
        token: data.token,
      };

    } catch (error) {
      console.error('❌ Google response handling error:', error);
      setError(error.message);
      setLoading(false);

      // Show user-friendly error messages
      let errorMessage = 'Google Sign-In failed. Please try again.';
      
      if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message.includes('Backend')) {
        errorMessage = 'Server error. Please try again later.';
      }

      Alert.alert('Sign-In Failed', errorMessage);

      return {
        success: false,
        error: error.message,
      };
    }
  };

  /**
   * Initiate Google Sign-In
   */
  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('🚀 Starting Expo Google Sign-In...');
      console.log('📋 Web Client ID:', webClientId);
      console.log('🔧 Request configured:', !!request);

      if (!request) {
        throw new Error('Google Sign-In not configured properly');
      }

      // Trigger the Google Sign-In flow
      await promptAsync();

    } catch (error) {
      console.error('❌ Sign-In initiation error:', error);
      setError(error.message);
      setLoading(false);
      Alert.alert('Error', 'Failed to start Google Sign-In');
    }
  };

  return {
    signInWithGoogle,
    loading,
    error,
    request, // Expose for debugging
  };
};
