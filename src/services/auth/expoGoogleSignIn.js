import * as Google from 'expo-auth-session/providers/google';
import * as AuthSession from 'expo-auth-session';
import { API_BASE } from '../../config/api';

/**
 * Expo Google Sign-In Service
 * 
 * This service handles Google OAuth authentication using Expo's auth session
 * which is compatible with Expo managed workflow
 */

class ExpoGoogleSignInService {
  constructor() {
    this.isConfigured = false;
    this.request = null;
    this.response = null;
    this.promptAsync = null;
  }

  /**
   * Configure Google Sign-In for Expo
   */
  configure() {
    try {
      // Your Google Web Client ID
      const webClientId = '1077220915596-2d7vvrpn87dc3dgi0g1h8s6too22a1am.apps.googleusercontent.com';
      
      console.log('🔧 Configuring Expo Google Sign-In...');
      console.log('📋 Web Client ID:', webClientId);

      // Configure the Google auth request
      const [request, response, promptAsync] = Google.useAuthRequest({
        webClientId: webClientId,
        scopes: ['profile', 'email'],
      });

      this.request = request;
      this.response = response;
      this.promptAsync = promptAsync;
      this.isConfigured = true;

      console.log('✅ Expo Google Sign-In configured successfully');
      return { request, response, promptAsync };
    } catch (error) {
      console.error('❌ Expo Google Sign-In configuration error:', error);
      throw new Error('Failed to configure Expo Google Sign-In');
    }
  }

  /**
   * Sign in with Google using Expo Auth Session
   */
  async signIn() {
    try {
      console.log('🚀 Starting Expo Google Sign-In...');

      // Step 1: Prompt for Google authentication
      const result = await this.promptAsync();
      
      console.log('📱 Google Auth Result:', result);

      if (result.type === 'cancel') {
        throw new Error('Sign-in was cancelled');
      }

      if (result.type !== 'success') {
        throw new Error('Google Sign-In failed');
      }

      // Step 2: Get access token from result
      const { access_token } = result.params;
      
      if (!access_token) {
        throw new Error('No access token received from Google');
      }

      console.log('🎯 GOOGLE ACCESS TOKEN RECEIVED:');
      console.log('📋 Access Token:', access_token);

      // Step 3: Get user info from Google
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

      // Step 4: Send to your backend
      console.log('🚀 Sending to backend:', `${API_BASE}/auth/jobseeker/google/mobile`);

      const response = await fetch(`${API_BASE}/auth/jobseeker/google/mobile`, {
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

      console.log('📡 Backend Response Status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.log('❌ Backend Error Response:', errorData);
        throw new Error(errorData.message || 'Backend authentication failed');
      }

      const data = await response.json();
      console.log('✅ Backend sign-in successful!');
      console.log('🎉 Backend Response Data:', JSON.stringify(data, null, 2));

      // Step 5: Return combined user data
      return {
        user: data.user,
        token: data.token,
        googleUser: userInfo,
        success: true,
      };

    } catch (error) {
      console.error('❌ Expo Google Sign-In error:', error);
      
      // Handle specific error cases
      if (error.message.includes('cancelled')) {
        throw new Error('Sign-in was cancelled');
      } else if (error.message.includes('network')) {
        throw new Error('Network error. Please check your connection.');
      } else {
        throw new Error(error.message || 'Google Sign-In failed');
      }
    }
  }

  /**
   * Sign out (clear local state)
   */
  async signOut() {
    try {
      // For Expo, we just clear local state
      this.request = null;
      this.response = null;
      this.promptAsync = null;
      this.isConfigured = false;
      
      console.log('✅ Expo Google Sign-out successful');
      return { success: true };
    } catch (error) {
      console.error('❌ Expo Google Sign-out error:', error);
      throw new Error('Sign-out failed');
    }
  }
}

// Export singleton instance
export const expoGoogleSignInService = new ExpoGoogleSignInService();
export default expoGoogleSignInService;
