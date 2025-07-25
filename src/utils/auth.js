import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { saveToken } from './secureStore';
import { API_BASE_URL } from '../config/api';

const API_BASE = API_BASE_URL;

// This enables the browser session to complete the login flow
WebBrowser.maybeCompleteAuthSession();

export const signInWithGoogle = async () => {
  try {
    // Step 1: Create mobile redirect URI
    const redirectUri = AuthSession.makeRedirectUri({
      useProxy: true,
    });

    // Step 2: Call backend to initiate Google OAuth with mobile redirect
    
    const response = await fetch(`${API_BASE}/auth/jobseeker/google-login-mobile`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        redirect_uri: redirectUri,
        platform: 'mobile'
      }),
    });

    if (!response.ok) {
      throw new Error(`Backend request failed: ${response.status}`);
    }

    const result = await response.json();

    if (!result.auth_url) {
      throw new Error('No OAuth URL received from backend');
    }

    // Step 3: Open Google OAuth URL
    const authResult = await WebBrowser.openAuthSessionAsync(
      result.auth_url,
      redirectUri
    );

    // Step 4: Handle the result
    if (authResult.type === 'success') {
      const url = authResult.url;

      // Parse the URL to extract tokens or codes
      const urlObj = new URL(url);
      const urlParams = new URLSearchParams(urlObj.search || urlObj.hash.substring(1));

      const accessToken = urlParams.get('access_token');
      const code = urlParams.get('code');
      const error = urlParams.get('error');

      if (error) {
        throw new Error(`OAuth error: ${error}`);
      }

      if (accessToken) {
        // Direct token received
        await saveToken(accessToken);
        return { token: accessToken, type: 'success' };
      } else if (code) {
        // Authorization code received - exchange for app token
        return await exchangeCodeForToken(code);
      } else {
        throw new Error('No token or authorization code received from Google');
      }
    } else if (authResult.type === 'cancel') {
      throw new Error('User cancelled Google sign-in');
    } else if (authResult.type === 'dismiss') {
      throw new Error('Google sign-in was dismissed. Please try again.');
    } else {
      throw new Error(`Google sign-in failed with type: ${authResult.type}`);
    }

  } catch (error) {
    throw error;
  }
};

// Helper function to exchange authorization code for app token
const exchangeCodeForToken = async (code) => {
  try {
    const response = await fetch(`${API_BASE}/auth/jobseeker/google-callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (!response.ok) {
      throw new Error(`Token exchange failed: ${response.status}`);
    }

    const result = await response.json();

    if (result.token) {
      await saveToken(result.token);
      return { token: result.token, type: 'success' };
    } else {
      throw new Error('No token received from backend');
    }
  } catch (error) {
    throw error;
  }
};

