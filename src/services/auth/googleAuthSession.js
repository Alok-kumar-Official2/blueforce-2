/**
 * Google OAuth Authentication using Expo AuthSession
 * This is the recommended approach for OAuth in Expo apps
 */

import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

// Complete the auth session for web
WebBrowser.maybeCompleteAuthSession();

// Google OAuth configuration
const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
const GOOGLE_ANDROID_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const GOOGLE_IOS_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;

/**
 * Get the appropriate client ID for AuthSession
 * For AuthSession with redirect URIs, we always use the Web Client ID
 * because Android/iOS client IDs don't support custom redirect URIs
 */
const getClientId = () => {
  // Always use Web Client ID for AuthSession since it supports redirect URIs
  return GOOGLE_WEB_CLIENT_ID;
};

/**
 * Main Google Sign-In function using Expo AuthSession
 */
export const signInWithGoogleAuthSession = async () => {
  try {
    console.log('🚀 Starting Google OAuth with AuthSession...');
    
    const clientId = getClientId();
    if (!clientId) {
      throw new Error(`Google Client ID not configured for platform: ${Platform.OS}`);
    }

    console.log(`🔧 Using Web Client ID for ${Platform.OS} (AuthSession requires Web Client):`, clientId.substring(0, 20) + '...');

    // Use the standard Expo redirect URI format that Google accepts
    const redirectUri = 'https://auth.expo.io/@alok-kumar/blueforce';

    console.log('🔗 Using Expo redirect URI:', redirectUri);

    // Create the auth request
    const request = new AuthSession.AuthRequest({
      clientId,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      redirectUri,
      extraParams: {
        access_type: 'offline',
        prompt: 'consent',
      },
    });

    console.log('🔗 Final Redirect URI:', request.redirectUri);

    // Perform the authentication
    const result = await request.promptAsync({
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      showInRecents: true,
    });

    console.log('📱 Auth result:', result.type);

    if (result.type === 'success') {
      console.log('✅ Authorization successful!');
      console.log('🔑 Authorization code received:', result.params.code ? 'Yes' : 'No');

      // Exchange authorization code for access token
      const tokenResult = await exchangeCodeForToken(result.params.code, request.redirectUri, clientId);
      
      if (tokenResult.success) {
        console.log('🎉 Google sign-in completed successfully!');
        return {
          success: true,
          accessToken: tokenResult.accessToken,
          refreshToken: tokenResult.refreshToken,
          userInfo: tokenResult.userInfo,
        };
      } else {
        throw new Error(tokenResult.error);
      }
    } else if (result.type === 'cancel') {
      console.log('❌ User cancelled the sign-in');
      return {
        success: false,
        error: 'User cancelled the sign-in process',
      };
    } else {
      console.log('❌ Authentication failed:', result.error);
      return {
        success: false,
        error: result.error?.message || 'Authentication failed',
      };
    }
  } catch (error) {
    console.error('💥 Google sign-in error:', error);
    return {
      success: false,
      error: error.message || 'An unexpected error occurred',
    };
  }
};

/**
 * Exchange authorization code for access token
 */
const exchangeCodeForToken = async (code, redirectUri, clientId) => {
  try {
    console.log('🔄 Exchanging authorization code for access token...');

    const clientSecret = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_SECRET;
    if (!clientSecret) {
      throw new Error('Google Client Secret not configured');
    }

    const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        grant_type: 'authorization_code',
        redirect_uri: redirectUri,
      }).toString(),
    });

    const tokenData = await tokenResponse.json();

    if (!tokenResponse.ok) {
      console.error('❌ Token exchange failed:', tokenData);
      throw new Error(tokenData.error_description || 'Token exchange failed');
    }

    console.log('✅ Token exchange successful!');
    console.log('🔑 Access token received:', tokenData.access_token ? 'Yes' : 'No');
    console.log('🔄 Refresh token received:', tokenData.refresh_token ? 'Yes' : 'No');

    // Get user info using the access token
    const userInfo = await fetchUserInfo(tokenData.access_token);

    return {
      success: true,
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token,
      userInfo,
    };
  } catch (error) {
    console.error('💥 Token exchange error:', error);
    return {
      success: false,
      error: error.message,
    };
  }
};

/**
 * Fetch user information from Google
 */
const fetchUserInfo = async (accessToken) => {
  try {
    console.log('👤 Fetching user information...');

    const userResponse = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userResponse.ok) {
      throw new Error('Failed to fetch user information');
    }

    const userInfo = await userResponse.json();
    console.log('✅ User info fetched successfully!');
    console.log('👤 User:', userInfo.name, `(${userInfo.email})`);

    return userInfo;
  } catch (error) {
    console.error('💥 Failed to fetch user info:', error);
    return null;
  }
};
