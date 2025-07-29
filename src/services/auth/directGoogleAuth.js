// Direct Google OAuth Service - Gets ID Token and sends to backend
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { API_BASE_URL, GOOGLE_WEB_CLIENT_ID } from '../../config/api';
import { saveToken } from '../../utils/secureStore';

// Configure WebBrowser for better UX
WebBrowser.maybeCompleteAuthSession();

/**
 * Direct Google OAuth - Gets Google ID token and sends to backend
 * This is the flow your backend team requested
 */
export const signInWithGoogleDirect = async () => {
  try {
    console.log('🚀 Starting direct Google OAuth...');

    // Step 1: Create redirect URI
    const redirectUri = makeRedirectUri({
      scheme: 'com.blueforce.app',
      useProxy: false, // Changed to false for better compatibility
    });

    console.log('🔗 Redirect URI:', redirectUri);

    // Step 2: Build Google OAuth URL
    const googleAuthUrl = buildGoogleAuthUrl(redirectUri);
    console.log('🌐 Google Auth URL:', googleAuthUrl);

    // Step 3: Open Google OAuth in browser
    const authResult = await WebBrowser.openAuthSessionAsync(
      googleAuthUrl,
      redirectUri
    );

    console.log('📱 Auth result:', authResult);

    if (authResult.type === 'success') {
      // Step 4: Extract authorization code from callback
      const { url } = authResult;
      const authCode = extractAuthCodeFromUrl(url);

      if (!authCode) {
        throw new Error('No authorization code received from Google');
      }

      console.log('✅ Authorization code received');

      // Step 5: Exchange authorization code for ID token
      const tokenData = await exchangeCodeForTokens(authCode, redirectUri);

      if (!tokenData.id_token) {
        throw new Error('No ID token received from Google');
      }

      console.log('✅ Google ID token received');

      // Step 6: Send ID token to your backend
      const backendResponse = await sendIdTokenToBackend(tokenData.id_token);

      // Step 7: Save your backend's JWT token
      if (backendResponse.token) {
        await saveToken(backendResponse.token);
      }

      return {
        success: true,
        token: backendResponse.token,
        user: backendResponse.user,
        googleTokens: tokenData,
      };
    } else if (authResult.type === 'cancel') {
      throw new Error('Google Sign-In was cancelled by user');
    } else if (authResult.type === 'dismiss') {
      throw new Error('Google Sign-In was dismissed by user');
    } else {
      throw new Error(`Google Sign-In failed with type: ${authResult.type}`);
    }
  } catch (error) {
    console.error('❌ Direct Google OAuth error:', error);
    throw error;
  }
};

/**
 * Build Google OAuth URL with proper parameters
 */
const buildGoogleAuthUrl = (redirectUri) => {
  const clientId = GOOGLE_WEB_CLIENT_ID;
  
  if (!clientId) {
    throw new Error('Google Web Client ID not configured. Please check EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID in your .env file.');
  }

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid email profile',
    access_type: 'offline',
    prompt: 'consent',
    include_granted_scopes: 'true',
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

/**
 * Extract authorization code from OAuth callback URL
 */
const extractAuthCodeFromUrl = (url) => {
  try {
    const urlObj = new URL(url);
    const code = urlObj.searchParams.get('code');
    const error = urlObj.searchParams.get('error');

    if (error) {
      throw new Error(`Google OAuth error: ${error}`);
    }

    return code;
  } catch (error) {
    console.error('Error extracting auth code:', error);
    return null;
  }
};

/**
 * Exchange authorization code for Google tokens (including ID token)
 */
const exchangeCodeForTokens = async (authCode, redirectUri) => {
  try {
    console.log('🔄 Exchanging authorization code for tokens...');

    const clientId = GOOGLE_WEB_CLIENT_ID;
    
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        code: authCode,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }).toString(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Token exchange failed: ${errorData.error_description || response.statusText}`);
    }

    const tokenData = await response.json();
    console.log('✅ Token exchange successful');

    return tokenData;
  } catch (error) {
    console.error('❌ Token exchange error:', error);
    throw error;
  }
};

/**
 * Send Google ID token to your backend
 */
const sendIdTokenToBackend = async (idToken) => {
  try {
    console.log('📤 Sending ID token to backend...');

    const response = await fetch(`${API_BASE_URL}/auth/jobseeker/google-login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        id_token: idToken,
        platform: 'mobile',
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Backend request failed: ${response.status}`);
    }

    const result = await response.json();

    if (!result.token) {
      throw new Error('No JWT token received from backend');
    }

    console.log('✅ Backend authentication successful');
    return result;
  } catch (error) {
    console.error('❌ Backend authentication error:', error);
    throw error;
  }
};

/**
 * Decode Google ID token to get user info (for debugging)
 */
export const decodeGoogleIdToken = (idToken) => {
  try {
    // Split the token into parts
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid ID token format');
    }

    // Decode the payload (middle part)
    const payload = parts[1];
    const decodedPayload = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

    return {
      email: decodedPayload.email,
      name: decodedPayload.name,
      picture: decodedPayload.picture,
      sub: decodedPayload.sub, // Google user ID
      iss: decodedPayload.iss, // Issuer
      aud: decodedPayload.aud, // Audience (your client ID)
      exp: decodedPayload.exp, // Expiration time
      iat: decodedPayload.iat, // Issued at time
    };
  } catch (error) {
    console.error('Error decoding ID token:', error);
    return null;
  }
};

/**
 * Test function to verify Google OAuth configuration
 */
export const testGoogleOAuthConfig = () => {
  const clientId = GOOGLE_WEB_CLIENT_ID;
  const apiBaseUrl = API_BASE_URL;

  const results = {
    hasClientId: !!clientId,
    hasApiBaseUrl: !!apiBaseUrl,
    clientId: clientId ? `${clientId.substring(0, 20)}...` : 'Missing',
    apiBaseUrl: apiBaseUrl || 'Missing',
  };

  console.log('🔍 Google OAuth Configuration:');
  console.log('  - Client ID:', results.hasClientId ? '✅ Configured' : '❌ Missing');
  console.log('  - API Base URL:', results.hasApiBaseUrl ? '✅ Configured' : '❌ Missing');
  console.log('  - Client ID Preview:', results.clientId);
  console.log('  - API Base URL:', results.apiBaseUrl);

  return results;
};
