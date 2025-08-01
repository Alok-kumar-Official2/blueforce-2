import { signInWithGoogleAccessToken } from './googleAccessTokenAuth';
import { signInWithGoogleImproved } from './improvedGoogleAuth';
import { signInWithGoogleSupabase } from './supabaseGoogleAuth';

/**
 * Main authentication service that tries different Google OAuth methods
 * This provides a fallback mechanism and easy switching between implementations
 */

/**
 * Primary Google authentication method using access tokens
 * This bypasses Supabase nonce validation issues
 */
export const authenticateWithGoogle = async () => {
  try {
    console.log('🚀 Starting Google authentication with access token method...');

    // Use the new access token method as primary
    const result = await signInWithGoogleAccessToken();

    console.log('✅ Google authentication successful with access token method');
    console.log('🎯 No more nonce validation errors!');

    return result;

  } catch (error) {
    console.error('❌ Access token method failed:', error);

    // Log specific error details for debugging
    if (error.message.includes('access_token')) {
      console.error('💡 Tip: Make sure your backend has the /auth/jobseeker/google-access-token endpoint');
    }

    throw new Error(`Google authentication failed: ${error.message}`);
  }
};

/**
 * Alternative authentication methods for fallback
 * (Keep these for backward compatibility or testing)
 */
export const authenticateWithGoogleSupabase = async () => {
  try {
    console.log('🚀 Starting Google authentication with Supabase method...');
    return await signInWithGoogleSupabase();
  } catch (error) {
    console.error('❌ Supabase method failed:', error);
    throw error;
  }
};

export const authenticateWithGoogleImproved = async () => {
  try {
    console.log('🚀 Starting Google authentication with improved method...');
    return await signInWithGoogleImproved();
  } catch (error) {
    console.error('❌ Improved method failed:', error);
    throw error;
  }
};

/**
 * Authentication method with automatic fallback
 * Tries access token method first, then falls back to other methods
 */
export const authenticateWithGoogleWithFallback = async () => {
  const methods = [
    { name: 'Access Token', fn: signInWithGoogleAccessToken },
    { name: 'Improved', fn: signInWithGoogleImproved },
    { name: 'Supabase', fn: signInWithGoogleSupabase },
  ];

  for (const method of methods) {
    try {
      console.log(`🚀 Trying Google authentication with ${method.name} method...`);
      const result = await method.fn();
      console.log(`✅ Google authentication successful with ${method.name} method`);
      return result;
    } catch (error) {
      console.error(`❌ ${method.name} method failed:`, error);
      // Continue to next method
    }
  }

  throw new Error('All Google authentication methods failed');
};

/**
 * Get authentication status and user info
 */
export const getAuthStatus = async () => {
  try {
    const { getToken } = await import('../../utils/auth');
    const token = await getToken();
    
    if (!token) {
      return { isAuthenticated: false, user: null };
    }

    // You can decode the JWT token here to get user info
    // or make an API call to verify the token
    return { isAuthenticated: true, token };
    
  } catch (error) {
    console.error('Error getting auth status:', error);
    return { isAuthenticated: false, user: null };
  }
};

/**
 * Logout function
 */
export const logout = async () => {
  try {
    const { removeToken } = await import('../../utils/auth');
    await removeToken();
    console.log('✅ Logout successful');
    return { success: true };
  } catch (error) {
    console.error('❌ Logout error:', error);
    throw error;
  }
};

/**
 * Refresh authentication token
 */
export const refreshAuth = async () => {
  try {
    // If you stored refresh tokens, you can use them here
    // For now, this is a placeholder for future implementation
    console.log('🔄 Refreshing authentication...');
    
    // You could implement refresh logic here using stored refresh tokens
    // const refreshToken = await getStoredRefreshToken();
    // const newTokens = await refreshGoogleAccessToken(refreshToken);
    
    throw new Error('Refresh not implemented yet - user needs to re-authenticate');
    
  } catch (error) {
    console.error('❌ Refresh auth error:', error);
    throw error;
  }
};

// Export the primary method as default
export default authenticateWithGoogle;
