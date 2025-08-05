import { GoogleSignin } from '@react-native-google-signin/google-signin';

/**
 * Google Sign-In Service for React Native + Supabase
 * 
 * This service handles:
 * 1. Google OAuth authentication via React Native Google Sign-In
 * 2. Supabase session creation with Google ID token
 * 3. User profile management
 */

class GoogleSignInService {
  constructor() {
    this.isConfigured = false;
  }

  /**
   * Configure Google Sign-In
   * Call this once in your app initialization
   */
  async configure() {
    try {
      GoogleSignin.configure({
        // Your actual Google Web Client ID
        webClientId: GOOGLE_WEB_CLIENT_ID || '1077220915596-2d7vvrpn87dc3dgi0g1h8s6too22a1am.apps.googleusercontent.com',

        // Request offline access (refresh token)
        offlineAccess: true,

        // Request user's profile information
        scopes: ['profile', 'email'],

        // Force account selection every time
        forceCodeForRefreshToken: true,
      });

      this.isConfigured = true;
      console.log('Google Sign-In configured successfully');
    } catch (error) {
      console.error('Google Sign-In configuration error:', error);
      throw new Error('Failed to configure Google Sign-In');
    }
  }

  /**
   * Check if Google Play Services are available
   */
  async checkPlayServices() {
    try {
      await GoogleSignin.hasPlayServices();
      return true;
    } catch (error) {
      console.error('Google Play Services not available:', error);
      return false;
    }
  }

  /**
   * Sign in with Google
   * Returns user data and Supabase session
   */
  async signIn() {
    try {
      // Ensure Google Sign-In is configured
      if (!this.isConfigured) {
        await this.configure();
      }

      // Check if Google Play Services are available (Android)
      const hasPlayServices = await this.checkPlayServices();
      if (!hasPlayServices) {
        throw new Error('Google Play Services not available');
      }

      console.log('Starting Google Sign-In...');

      // Step 1: Sign in with Google
      const userInfo = await GoogleSignin.signIn();
      console.log('Google Sign-In successful:', userInfo.user.email);

      // Step 2: Get Google ID token
      const { idToken } = userInfo;
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      // 🔍 LOG THE GOOGLE TOKEN FOR DEBUGGING
      console.log('🎯 GOOGLE ID TOKEN RECEIVED:');
      console.log('📋 Token:', idToken);
      console.log('📧 User Email:', userInfo.user.email);
      console.log('👤 User Name:', userInfo.user.name);
      console.log('🖼️ User Photo:', userInfo.user.photo);
      console.log('🔗 Full User Info:', JSON.stringify(userInfo, null, 2));

      console.log('🚀 Sending to backend:', `${API_BASE}/auth/jobseeker/google/mobile`);

      // Step 3: Sign in to your backend with Google ID token
      const response = await fetch(`${API_BASE}/auth/jobseeker/google/mobile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_token: idToken,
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

      // Step 4: Return combined user data
      return {
        user: data.user,
        token: data.token,
        googleUser: userInfo.user,
        success: true,
      };

    } catch (error) {
      console.error('Google Sign-In error:', error);
      
      // Handle specific error cases
      if (error.code === 'SIGN_IN_CANCELLED') {
        throw new Error('Sign-in was cancelled');
      } else if (error.code === 'IN_PROGRESS') {
        throw new Error('Sign-in already in progress');
      } else if (error.code === 'PLAY_SERVICES_NOT_AVAILABLE') {
        throw new Error('Google Play Services not available');
      } else {
        throw new Error(error.message || 'Google Sign-In failed');
      }
    }
  }

  /**
   * Sign out from Google and Supabase
   */
  async signOut() {
    try {
      // Sign out from Google
      await GoogleSignin.signOut();

      console.log('Sign-out successful');
      return { success: true };
    } catch (error) {
      console.error('Sign-out error:', error);
      throw new Error('Sign-out failed');
    }
  }

  /**
   * Get current Google user (if signed in)
   */
  async getCurrentUser() {
    try {
      const userInfo = await GoogleSignin.getCurrentUser();
      return userInfo;
    } catch (error) {
      console.log('No current Google user');
      return null;
    }
  }

  /**
   * Check if user is signed in to Google
   */
  async isSignedIn() {
    try {
      return await GoogleSignin.isSignedIn();
    } catch (error) {
      return false;
    }
  }

  /**
   * Revoke access (disconnect app from Google account)
   */
  async revokeAccess() {
    try {
      await GoogleSignin.revokeAccess();
      console.log('Access revoked successfully');
      return { success: true };
    } catch (error) {
      console.error('Revoke access error:', error);
      throw new Error('Failed to revoke access');
    }
  }
}

// Export singleton instance
export const googleSignInService = new GoogleSignInService();
export default googleSignInService;
