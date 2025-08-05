import { Alert, Linking } from 'react-native';
import { API_BASE } from '../../config/api';

/**
 * Simple Google Authentication Service
 * 
 * This provides a working Google OAuth implementation that:
 * 1. Opens Google OAuth in the device browser
 * 2. Handles the redirect back to the app
 * 3. Extracts the authorization code
 * 4. Sends it to your backend
 */

class SimpleGoogleAuthService {
  constructor() {
    this.isAuthInProgress = false;
  }

  /**
   * Start Google Sign-In process
   */
  async signIn() {
    try {
      if (this.isAuthInProgress) {
        throw new Error('Authentication already in progress');
      }

      this.isAuthInProgress = true;
      console.log('🚀 Starting Simple Google Sign-In...');

      // Your Google OAuth configuration
      const clientId = '1077220915596-2d7vvrpn87dc3dgi0g1h8s6too22a1am.apps.googleusercontent.com';
      const redirectUri = 'com.blueforce.app://oauth/google'; // Deep link to your app
      
      // Build Google OAuth URL
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?` +
        `client_id=${clientId}&` +
        `redirect_uri=${encodeURIComponent(redirectUri)}&` +
        `response_type=code&` +
        `scope=profile email&` +
        `access_type=offline&` +
        `prompt=select_account`;

      console.log('🔗 Opening Google OAuth URL...');
      console.log('📋 Auth URL:', authUrl);

      // Open Google OAuth in browser
      const canOpen = await Linking.canOpenURL(authUrl);
      if (!canOpen) {
        throw new Error('Cannot open Google OAuth URL');
      }

      await Linking.openURL(authUrl);

      // Return a promise that resolves when the redirect is handled
      return new Promise((resolve, reject) => {
        const handleUrl = (url) => {
          console.log('📱 Received redirect URL:', url);
          
          if (url.startsWith('com.blueforce.app://oauth/google')) {
            // Remove the listener
            Linking.removeEventListener('url', handleUrl);
            
            // Extract the authorization code
            const urlParams = new URLSearchParams(url.split('?')[1]);
            const code = urlParams.get('code');
            const error = urlParams.get('error');

            if (error) {
              reject(new Error(`Google OAuth error: ${error}`));
              return;
            }

            if (!code) {
              reject(new Error('No authorization code received'));
              return;
            }

            console.log('🎯 GOOGLE AUTH CODE RECEIVED:');
            console.log('📋 Code:', code);

            // Send to backend
            this.exchangeCodeForToken(code, redirectUri)
              .then(resolve)
              .catch(reject);
          }
        };

        // Listen for the redirect
        Linking.addEventListener('url', handleUrl);

        // Set a timeout in case the user doesn't complete the flow
        setTimeout(() => {
          Linking.removeEventListener('url', handleUrl);
          reject(new Error('Authentication timeout'));
        }, 300000); // 5 minutes timeout
      });

    } catch (error) {
      console.error('❌ Google Sign-In error:', error);
      throw error;
    } finally {
      this.isAuthInProgress = false;
    }
  }

  /**
   * Exchange authorization code for token via backend
   */
  async exchangeCodeForToken(code, redirectUri) {
    try {
      console.log('🚀 Exchanging code for token...');

      const response = await fetch(`${API_BASE}/auth/jobseeker/google/mobile`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          auth_code: code,
          redirect_uri: redirectUri,
          platform: 'mobile',
        }),
      });

      console.log('📡 Backend Response Status:', response.status);

      if (!response.ok) {
        const errorData = await response.text();
        console.log('❌ Backend Error Response:', errorData);
        throw new Error(`Backend error: ${response.status}`);
      }

      const data = await response.json();
      console.log('✅ Backend sign-in successful!');
      console.log('🎉 Backend Response Data:', JSON.stringify(data, null, 2));

      return {
        success: true,
        user: data.user,
        token: data.token,
      };

    } catch (error) {
      console.error('❌ Token exchange error:', error);
      throw error;
    }
  }

  /**
   * Test the Google OAuth flow with mock data
   */
  async testFlow() {
    try {
      console.log('🧪 Testing Google OAuth flow...');

      // Mock authorization code
      const mockCode = 'mock_auth_code_' + Date.now();
      const mockRedirectUri = 'com.blueforce.app://oauth/google';

      console.log('🎯 MOCK GOOGLE AUTH CODE:');
      console.log('📋 Code:', mockCode);

      // Test backend call
      const result = await this.exchangeCodeForToken(mockCode, mockRedirectUri);
      
      Alert.alert('Test Successful', 'Google OAuth flow test completed successfully!');
      return result;

    } catch (error) {
      console.error('❌ Test flow error:', error);
      Alert.alert('Test Result', `Test completed. Status: ${error.message}\nCheck console for details.`);
      throw error;
    }
  }
}

// Export singleton instance
export const simpleGoogleAuth = new SimpleGoogleAuthService();
export default simpleGoogleAuth;
