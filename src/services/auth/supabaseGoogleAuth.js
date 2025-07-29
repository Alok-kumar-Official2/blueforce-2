// Supabase Google OAuth Service
import { makeRedirectUri } from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { API_BASE_URL } from '../../config/api';
import { saveToken } from '../../utils/secureStore';
import supabase from '../../utils/supabase';

// Configure WebBrowser for better UX
WebBrowser.maybeCompleteAuthSession();

/**
 * Sign in with Google using Supabase OAuth
 * This will generate a JWT token that can be sent to your backend
 */
export const signInWithGoogleSupabase = async () => {
  try {
    // Check if Supabase is available
    if (!supabase) {
      throw new Error('Supabase is not configured. Please check your environment variables.');
    }

    // Step 1: Create redirect URI for mobile
    const redirectUri = makeRedirectUri({
      scheme: 'com.blueforce.app',
      useProxy: true,
    });

    console.log('🔗 Redirect URI:', redirectUri);

    // Step 2: Start Google OAuth flow with Supabase
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUri,
        queryParams: {
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    });

    if (error) {
      throw new Error(`Supabase OAuth error: ${error.message}`);
    }

    if (!data?.url) {
      throw new Error('No OAuth URL received from Supabase');
    }

    console.log('🚀 Opening Google OAuth URL...');

    // Step 3: Open Google OAuth URL in browser
    const authResult = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectUri
    );

    console.log('📱 Auth result:', authResult);

    if (authResult.type === 'success') {
      // Step 4: Extract tokens from the callback URL
      const url = authResult.url;
      const urlParams = extractParamsFromUrl(url);

      if (urlParams.error) {
        throw new Error(`OAuth error: ${urlParams.error_description || urlParams.error}`);
      }

      // Step 5: Get the session from Supabase
      const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

      if (sessionError) {
        throw new Error(`Session error: ${sessionError.message}`);
      }

      if (!sessionData?.session) {
        throw new Error('No session found after OAuth');
      }

      const { session } = sessionData;
      const { access_token, refresh_token, user } = session;

      console.log('✅ Google OAuth successful');
      console.log('👤 User:', user.email);

      // Step 6: Send the JWT token to your backend
      const backendResponse = await sendTokenToBackend({
        supabaseAccessToken: access_token,
        supabaseRefreshToken: refresh_token,
        userEmail: user.email,
        userName: user.user_metadata?.full_name || user.email,
        userAvatar: user.user_metadata?.avatar_url,
      });

      // Step 7: Save your backend's JWT token
      if (backendResponse.token) {
        await saveToken(backendResponse.token);
      }

      return {
        success: true,
        token: backendResponse.token,
        user: backendResponse.user || {
          id: user.id,
          email: user.email,
          name: user.user_metadata?.full_name || user.email,
          avatar: user.user_metadata?.avatar_url,
        },
        supabaseSession: session,
      };
    } else if (authResult.type === 'cancel') {
      throw new Error('Google Sign-In was cancelled');
    } else {
      throw new Error('Google Sign-In failed');
    }
  } catch (error) {
    console.error('❌ Google OAuth error:', error);
    throw error;
  }
};

/**
 * Send Supabase JWT token to your backend
 * Your backend will verify the token and return your app's JWT
 */
const sendTokenToBackend = async ({ supabaseAccessToken, supabaseRefreshToken, userEmail, userName, userAvatar }) => {
  try {
    console.log('📤 Sending token to backend...');

    const response = await fetch(`${API_BASE_URL}/auth/jobseeker/google-oauth`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAccessToken}`, // Send Supabase token in header
      },
      body: JSON.stringify({
        supabase_access_token: supabaseAccessToken,
        supabase_refresh_token: supabaseRefreshToken,
        user_email: userEmail,
        user_name: userName,
        user_avatar: userAvatar,
        provider: 'google',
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
    console.error('❌ Backend token exchange error:', error);
    throw error;
  }
};

/**
 * Extract parameters from OAuth callback URL
 */
const extractParamsFromUrl = (url) => {
  const urlObj = new URL(url);
  const params = {};

  // Check both search params and hash params
  const searchParams = new URLSearchParams(urlObj.search);
  const hashParams = new URLSearchParams(urlObj.hash.substring(1));

  // Combine both
  for (const [key, value] of searchParams) {
    params[key] = value;
  }
  for (const [key, value] of hashParams) {
    params[key] = value;
  }

  return params;
};

/**
 * Sign out from both Supabase and clear local tokens
 */
export const signOutGoogleSupabase = async () => {
  try {
    if (!supabase) {
      console.warn('Supabase not available for sign out');
      return;
    }

    // Sign out from Supabase
    const { error } = await supabase.auth.signOut();
    if (error) {
      console.error('Supabase sign out error:', error);
    }

    // Clear local tokens
    const { removeToken } = await import('../../utils/secureStore');
    await removeToken();

    console.log('✅ Signed out successfully');
  } catch (error) {
    console.error('❌ Sign out error:', error);
    throw error;
  }
};

/**
 * Get current Supabase session
 */
export const getCurrentSupabaseSession = async () => {
  try {
    if (!supabase) {
      return null;
    }

    const { data: { session }, error } = await supabase.auth.getSession();
    
    if (error) {
      throw error;
    }

    return session;
  } catch (error) {
    console.error('❌ Get session error:', error);
    return null;
  }
};

/**
 * Refresh Supabase session and update backend token
 */
export const refreshSupabaseSession = async () => {
  try {
    if (!supabase) {
      throw new Error('Supabase not available for session refresh');
    }

    const { data: { session }, error } = await supabase.auth.refreshSession();
    
    if (error) {
      throw error;
    }

    if (session) {
      // Update backend with new token
      const backendResponse = await sendTokenToBackend({
        supabaseAccessToken: session.access_token,
        supabaseRefreshToken: session.refresh_token,
        userEmail: session.user.email,
        userName: session.user.user_metadata?.full_name || session.user.email,
        userAvatar: session.user.user_metadata?.avatar_url,
      });

      if (backendResponse.token) {
        await saveToken(backendResponse.token);
      }

      return backendResponse;
    }

    return null;
  } catch (error) {
    console.error('❌ Refresh session error:', error);
    throw error;
  }
};
