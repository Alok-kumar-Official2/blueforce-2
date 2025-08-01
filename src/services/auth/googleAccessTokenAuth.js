import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import {
  GOOGLE_WEB_CLIENT_ID
} from '../../config/api';
import { signInWithGoogleAuthSession } from './googleAuthSession';

/**
 * Google OAuth with Access Token (bypasses Supabase nonce validation)
 * This implementation gets Google access tokens directly instead of ID tokens
 * to avoid the nonce validation issues with Supabase
 */
export const signInWithGoogleAccessToken = async () => {
  try {
    console.log('🚀 Starting Google OAuth with AuthSession...');

    // Use the new AuthSession approach which is more reliable
    const result = await signInWithGoogleAuthSession();

    if (result.success) {
      console.log('✅ AuthSession sign-in successful!');
      return result;
    } else {
      console.log('❌ AuthSession failed, falling back to web flow...');
      return await fallbackWebFlow();
    }
  } catch (error) {
    console.error('💥 AuthSession error, trying fallback:', error);
    return await fallbackWebFlow();
  }
};

/**
 * Fallback web flow for when AuthSession fails
 */
const fallbackWebFlow = async () => {
  try {
    console.log('🌐 Using fallback web OAuth flow...');

    // Configure WebBrowser for proper redirect handling (web only)
    WebBrowser.maybeCompleteAuthSession();

    // Step 1: Create redirect URI
    // Use different redirect URIs for web vs mobile
    const redirectUri = Platform.OS === 'web'
      ? 'http://localhost:8081'
      : 'https://auth.expo.io/@alok-kumar/blueforce';

    console.log('🔗 Redirect URI:', redirectUri);

    // Step 2: Build Google OAuth URL for access token
    const googleAuthUrl = buildGoogleAccessTokenUrl(redirectUri);
    console.log('🌐 Google Auth URL:', googleAuthUrl);

    // Step 3: Open Google OAuth in browser with manual URL monitoring
    const authResult = await WebBrowser.openAuthSessionAsync(
      googleAuthUrl,
      redirectUri
    );

    console.log('📱 Auth result type:', authResult.type);
    console.log('📱 Auth result URL:', authResult.url);
    console.log('📱 Full auth result:', JSON.stringify(authResult, null, 2));

    // Additional debugging for dismiss case
    if (authResult.type === 'dismiss') {
      console.log('🔍 Checking if URL contains auth code despite dismiss...');
      console.log('🔍 URL exists:', !!authResult.url);
      if (authResult.url) {
        console.log('🔍 URL contains code:', authResult.url.includes('code='));
        console.log('🔍 URL contains error:', authResult.url.includes('error='));
      }
    }

    // Handle different result types
    let authCode = null;
    let finalUrl = null;

    if (authResult.type === 'success') {
      finalUrl = authResult.url;
      console.log('✅ Success! Final URL:', finalUrl);

      // Check if URL contains authorization code
      if (finalUrl && finalUrl.includes('code=')) {
        console.log('🎯 Authorization code detected in URL!');
      } else {
        console.log('❌ No authorization code found in success URL');
      }

      console.log('🔍 Analyzing URL for auth code...');

      // Step 4: Extract authorization code from callback
      authCode = extractAuthCodeFromUrl(finalUrl);

      if (!authCode) {
        console.log('❌ No authorization code found in URL:', finalUrl);
        throw new Error('No authorization code received from Google');
      }
    } else if (authResult.type === 'dismiss') {
      // Sometimes the auth code is still in the URL even when dismissed
      console.log('⚠️ User dismissed browser');
      if (authResult.url && authResult.url.includes('code=')) {
        console.log('🎯 But authorization code found in dismiss URL!');
        authCode = extractAuthCodeFromUrl(authResult.url);
        if (!authCode) {
          throw new Error('User dismissed the OAuth flow');
        }
        console.log('✅ Proceeding with auth code from dismissed session...');
      } else {
        throw new Error('User dismissed the OAuth flow');
      }
    } else if (authResult.type === 'cancel') {
      throw new Error('User cancelled Google OAuth');
    } else {
      throw new Error('Google OAuth failed');
    }

    // If we reach here, we should have an auth code
    if (!authCode) {
      throw new Error('No authorization code received from Google');
    }

    console.log('✅ Authorization code received:', authCode.substring(0, 20) + '...');

    // Step 5: Exchange authorization code for access token
    const tokenData = await exchangeCodeForAccessToken(authCode, redirectUri);

    if (!tokenData.access_token) {
      throw new Error('No access token received from Google');
    }

    console.log('✅ Google access token received');

    // Step 6: Get user info using access token
    const userInfo = await getUserInfoWithAccessToken(tokenData.access_token);

    console.log('✅ Google OAuth successful! Token and user info retrieved');
    console.log('🔑 Access Token (first 20 chars):', tokenData.access_token.substring(0, 20) + '...');
    console.log('👤 User Info:', userInfo);

    // Return the access token and user info (no backend call)
    return {
      success: true,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      userInfo: userInfo,
      // For compatibility with existing code
      token: tokenData.access_token,
      user: userInfo,
    };

  } catch (error) {
    console.error('❌ Google Access Token OAuth error:', error);
    throw error;
  }
};

/**
 * Build Google OAuth URL that requests access token (not ID token)
 */
const buildGoogleAccessTokenUrl = (redirectUri) => {
  // Use Web Client ID for all platforms for now
  const clientId = GOOGLE_WEB_CLIENT_ID;

  if (!clientId) {
    throw new Error('Google Web Client ID not configured');
  }

  console.log(`🔧 Using Web Client ID for ${Platform.OS}:`, clientId.substring(0, 20) + '...');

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
 * Extract authorization code from callback URL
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
    console.error('Error parsing callback URL:', error);
    return null;
  }
};

/**
 * Exchange authorization code for access token
 */
const exchangeCodeForAccessToken = async (authCode, redirectUri) => {
  try {
    console.log('🔄 Exchanging authorization code for access token...');

    // Use Web Client ID for all platforms
    const clientId = GOOGLE_WEB_CLIENT_ID;

    const clientSecret = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_SECRET;

    if (!clientSecret) {
      throw new Error('Google client secret is not configured');
    }

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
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
    console.log('✅ Access token exchange successful');

    return tokenData;
  } catch (error) {
    console.error('❌ Token exchange error:', error);
    throw error;
  }
};

/**
 * Get user information using Google access token
 */
const getUserInfoWithAccessToken = async (accessToken) => {
  try {
    console.log('👤 Fetching user info with access token...');

    const response = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch user info: ${response.statusText}`);
    }

    const userInfo = await response.json();
    console.log('✅ User info fetched successfully');

    return userInfo;
  } catch (error) {
    console.error('❌ User info fetch error:', error);
    throw error;
  }
};

/**
 * Send Google access token and user info to backend (DISABLED FOR NOW)
 * You can implement this later when your backend is ready
 */
const sendAccessTokenToBackend = async ({ accessToken, refreshToken, userInfo }) => {
  console.log('📤 Backend integration disabled - returning mock response');
  console.log('🔑 Access Token available:', accessToken ? 'Yes' : 'No');
  console.log('👤 User Info available:', userInfo ? 'Yes' : 'No');

  // Return mock response for now
  return {
    success: true,
    message: 'Backend integration will be implemented later',
    accessToken,
    userInfo
  };
};

/**
 * Refresh Google access token
 */
export const refreshGoogleAccessToken = async (refreshToken) => {
  try {
    console.log('🔄 Refreshing Google access token...');

    const clientId = GOOGLE_WEB_CLIENT_ID;

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }).toString(),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Token refresh failed: ${errorData.error_description || response.statusText}`);
    }

    const tokenData = await response.json();
    console.log('✅ Access token refreshed successfully');

    return tokenData;
  } catch (error) {
    console.error('❌ Token refresh error:', error);
    throw error;
  }
};
