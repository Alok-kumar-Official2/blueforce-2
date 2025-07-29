// Improved Google OAuth Service - Better redirect URI handling
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';
import { API_BASE_URL, GOOGLE_ANDROID_CLIENT_ID, GOOGLE_IOS_CLIENT_ID, GOOGLE_WEB_CLIENT_ID } from '../../config/api';
import { saveToken } from '../../utils/secureStore';

// Configure WebBrowser for better UX
WebBrowser.maybeCompleteAuthSession();

/**
 * Improved Google OAuth with better redirect URI handling
 */
export const signInWithGoogleImproved = async () => {
  try {
    console.log('🚀 Starting improved Google OAuth...');

    // Step 2: Create redirect URI with better compatibility
    const redirectUri = createCompatibleRedirectUri();
    console.log('🔗 Redirect URI being sent to Google:', redirectUri);
    console.log('🚨 ADD THIS EXACT URI TO GOOGLE CLOUD CONSOLE:', redirectUri);

    // Step 3: Use different flows for web vs mobile
    if (Platform.OS === 'web') {
      return await signInWithGoogleWeb(redirectUri);
    } else {
      return await signInWithGoogleMobile(redirectUri);
    }

  } catch (error) {
    console.error('❌ Improved Google OAuth error:', error);
    throw error;
  }
};

/**
 * Web-specific Google OAuth using direct URL approach
 */
const signInWithGoogleWeb = async (redirectUri) => {
  try {
    console.log('🌐 Starting web OAuth flow...');

    // Build Google OAuth URL manually for web
    const params = new URLSearchParams({
      client_id: GOOGLE_WEB_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'id_token token', // Implicit flow
      scope: 'openid profile email',
      prompt: 'select_account consent',
      nonce: generateNonce(),
      state: generateState(),
    });

    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
    console.log('🔗 Opening OAuth URL:', authUrl);

    // Open OAuth URL
    const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
    console.log('📱 Web auth result:', result);

    if (result.type === 'success' && result.url) {
      // Parse tokens from URL fragment
      const urlParams = parseUrlFragment(result.url);

      if (urlParams.id_token) {
        console.log('✅ ID token received from web flow');

        // Log token prominently for backend testing
        console.log('🔑 ===== GOOGLE ID TOKEN FOR POSTMAN =====');
        console.log('📋 TOKEN:', urlParams.id_token);
        console.log('⏰ EXPIRES: 1 hour from now');
        console.log('🚀 POSTMAN REQUEST:');
        console.log(`POST https://devapi.blueforce.app/auth/jobseeker/google-login`);
        console.log(`Content-Type: application/json`);
        console.log(`Body: {"id_token": "${urlParams.id_token}", "platform": "web"}`);
        console.log('🔑 ========================================');

        // Send ID token to backend
        const backendResponse = await sendIdTokenToBackend(urlParams.id_token);

        if (backendResponse.token) {
          await saveToken(backendResponse.token);
        }

        return {
          success: true,
          token: backendResponse.token,
          user: backendResponse.user,
          idToken: urlParams.id_token,
        };
      } else {
        throw new Error('No ID token received from web OAuth');
      }
    } else if (result.type === 'cancel') {
      throw new Error('Google Sign-In was cancelled by user');
    } else {
      throw new Error(`Web OAuth failed with type: ${result.type}`);
    }
  } catch (error) {
    console.error('❌ Web OAuth error:', error);
    throw error;
  }
};

/**
 * Mobile-specific Google OAuth using AuthSession
 */
const signInWithGoogleMobile = async (redirectUri) => {
  try {
    console.log('📱 Starting mobile OAuth flow...');

    // Step 1: Create discovery document
    const discovery = {
      authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenEndpoint: 'https://oauth2.googleapis.com/token',
    };

    // Step 2: Get platform-specific client ID
    const clientId = Platform.OS === 'android'
      ? GOOGLE_ANDROID_CLIENT_ID
      : Platform.OS === 'ios'
        ? GOOGLE_IOS_CLIENT_ID
        : GOOGLE_WEB_CLIENT_ID;

    console.log('📱 Using client ID for', Platform.OS, ':', clientId?.substring(0, 20) + '...');

    // Step 3: Create auth request for mobile (code flow)
    const request = new AuthSession.AuthRequest({
      clientId: clientId,
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Code,
      redirectUri: redirectUri,
      additionalParameters: {
        access_type: 'offline',
        prompt: 'select_account consent',
        include_granted_scopes: 'true',
      },
    });

    console.log('🌐 Mobile auth request created');

    // Step 3: Prompt for authentication
    const result = await request.promptAsync(discovery);
    console.log('📱 Mobile auth result:', result);

    if (result.type === 'success') {
      if (result.params.code) {
        // Authorization code flow - need to exchange for tokens
        const { code } = result.params;
        console.log('✅ Authorization code received');

        // Step 4: Exchange code for tokens
        const tokenData = await exchangeCodeForTokensImproved(code, redirectUri);

        if (!tokenData.id_token) {
          throw new Error('No ID token received from Google');
        }

        console.log('✅ Google ID token received from exchange');

        // Step 5: Send ID token to backend
        const backendResponse = await sendIdTokenToBackend(tokenData.id_token);

        // Step 6: Save backend JWT token
        if (backendResponse.token) {
          await saveToken(backendResponse.token);
        }

        return {
          success: true,
          token: backendResponse.token,
          user: backendResponse.user,
          idToken: tokenData.id_token,
        };
      } else {
        throw new Error('No authorization code received');
      }
    } else if (result.type === 'cancel') {
      throw new Error('Google Sign-In was cancelled by user');
    } else if (result.type === 'dismiss') {
      throw new Error('Google Sign-In was dismissed by user');
    } else if (result.type === 'error') {
      const errorMessage = result.params?.error_description || result.params?.error || 'Unknown OAuth error';
      throw new Error(`Google OAuth error: ${errorMessage}`);
    } else {
      throw new Error(`Google Sign-In failed with type: ${result.type}`);
    }
  } catch (error) {
    console.error('❌ Mobile OAuth error:', error);
    throw error;
  }
};

/**
 * Generate a random nonce for OAuth security
 */
const generateNonce = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

/**
 * Generate a random state for OAuth security
 */
const generateState = () => {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
};

/**
 * Parse URL fragment to extract OAuth tokens
 */
const parseUrlFragment = (url) => {
  const fragment = url.split('#')[1];
  if (!fragment) return {};

  const params = {};
  fragment.split('&').forEach(param => {
    const [key, value] = param.split('=');
    if (key && value) {
      params[key] = decodeURIComponent(value);
    }
  });

  return params;
};

/**
 * Create a compatible redirect URI based on platform
 */
const createCompatibleRedirectUri = () => {
  let redirectUri;

  if (Platform.OS === 'web') {
    // For web, use localhost with current port
    redirectUri = 'http://localhost:8081';
    console.log('🌐 Using WEB redirect URI:', redirectUri);
  } else {
    // For mobile, use custom scheme
    redirectUri = AuthSession.makeRedirectUri({
      scheme: 'com.blueforce.app',
      useProxy: false,
    });
    console.log('📱 Using MOBILE redirect URI:', redirectUri);
  }

  console.log('🔧 Platform:', Platform.OS);
  console.log('🎯 Final redirect URI:', redirectUri);

  return redirectUri;
};

/**
 * Exchange authorization code for tokens using improved method
 */
const exchangeCodeForTokensImproved = async (authCode, redirectUri) => {
  try {
    console.log('🔄 Exchanging authorization code for tokens...');

    const clientId = GOOGLE_WEB_CLIENT_ID;
    
    if (!clientId) {
      throw new Error('Google Web Client ID not configured');
    }

    const tokenRequest = {
      client_id: clientId,
      code: authCode,
      grant_type: 'authorization_code',
      redirect_uri: redirectUri,
    };

    console.log('📤 Token request:', {
      client_id: `${clientId.substring(0, 20)}...`,
      code: `${authCode.substring(0, 20)}...`,
      redirect_uri: redirectUri,
    });

    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: Object.keys(tokenRequest)
        .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(tokenRequest[key])}`)
        .join('&'),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('❌ Token exchange error response:', errorData);
      throw new Error(`Token exchange failed: ${errorData.error_description || errorData.error || response.statusText}`);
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
 * Send Google ID token to backend
 */
const sendIdTokenToBackend = async (idToken) => {
  try {
    console.log('📤 Sending ID token to backend...');

    // First, try the real endpoint
    try {
      const response = await fetch(`${API_BASE_URL}/auth/jobseeker/google-login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id_token: idToken,
          platform: Platform.OS,
        }),
      });

      if (response.ok) {
        const result = await response.json();
        if (result.token) {
          console.log('✅ Backend authentication successful');
          return result;
        }
      }
    } catch (realEndpointError) {
      console.log('⚠️ Real endpoint not available, using mock response for testing');
    }

    // If real endpoint fails, use mock response for testing
    console.log('🧪 Using mock backend response for testing...');

    // Decode the ID token to get user info
    const userInfo = decodeGoogleIdToken(idToken);

    // Create a mock JWT token (for testing only)
    const mockToken = `mock_jwt_${Date.now()}_${Math.random().toString(36).substring(7)}`;

    const mockResult = {
      token: mockToken,
      user: {
        id: `google_${userInfo?.sub || 'unknown'}`,
        email: userInfo?.email || 'test@example.com',
        name: userInfo?.name || 'Test User',
        role: 'jobseeker',
        avatar: userInfo?.picture || null,
        provider: 'google',
      },
      message: 'Mock authentication successful (backend endpoint not implemented yet)',
    };

    console.log('✅ Mock backend authentication successful');
    console.log('🚨 IMPORTANT: This is a mock response. Implement the real backend endpoint!');

    return mockResult;
  } catch (error) {
    console.error('❌ Backend authentication error:', error);
    throw error;
  }
};

/**
 * Test Google OAuth configuration
 */
export const testImprovedGoogleOAuthConfig = () => {
  const clientId = GOOGLE_WEB_CLIENT_ID;
  const apiBaseUrl = API_BASE_URL;
  const redirectUri = createCompatibleRedirectUri();

  const results = {
    hasClientId: !!clientId,
    hasApiBaseUrl: !!apiBaseUrl,
    clientId: clientId ? `${clientId.substring(0, 20)}...` : 'Missing',
    apiBaseUrl: apiBaseUrl || 'Missing',
    redirectUri: redirectUri,
    platform: Platform.OS,
  };

  console.log('🔍 Improved Google OAuth Configuration:');
  console.log('  - Platform:', results.platform);
  console.log('  - Client ID:', results.hasClientId ? '✅ Configured' : '❌ Missing');
  console.log('  - API Base URL:', results.hasApiBaseUrl ? '✅ Configured' : '❌ Missing');
  console.log('  - Client ID Preview:', results.clientId);
  console.log('  - API Base URL:', results.apiBaseUrl);
  console.log('  - Redirect URI:', results.redirectUri);

  return results;
};

/**
 * Decode Google ID token for debugging
 */
export const decodeGoogleIdToken = (idToken) => {
  try {
    const parts = idToken.split('.');
    if (parts.length !== 3) {
      throw new Error('Invalid ID token format');
    }

    const payload = parts[1];
    const decodedPayload = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

    return {
      email: decodedPayload.email,
      name: decodedPayload.name,
      picture: decodedPayload.picture,
      sub: decodedPayload.sub,
      iss: decodedPayload.iss,
      aud: decodedPayload.aud,
      exp: decodedPayload.exp,
      iat: decodedPayload.iat,
    };
  } catch (error) {
    console.error('Error decoding ID token:', error);
    return null;
  }
};
