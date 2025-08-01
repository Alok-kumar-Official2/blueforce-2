import { GoogleSignin, statusCodes } from '@react-native-google-signin/google-signin';
import { Platform } from 'react-native';

/**
 * Google Sign-In for Mobile (Android/iOS)
 * Uses the proper Google Sign-In SDK instead of web OAuth flow
 */

/**
 * Configure Google Sign-In
 */
const configureGoogleSignIn = () => {
  try {
    console.log('🔧 Configuring Google Sign-In for mobile...');
    
    // Get the appropriate client ID for the platform
    let webClientId;
    if (Platform.OS === 'android') {
      webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID; // Use Web Client ID for Android
    } else if (Platform.OS === 'ios') {
      webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID; // Use Web Client ID for iOS too
    }

    if (!webClientId) {
      throw new Error(`Google Web Client ID not configured for ${Platform.OS}`);
    }

    GoogleSignin.configure({
      webClientId: webClientId, // Required for offline access and server-side verification
      offlineAccess: true, // Get refresh token
      hostedDomain: '', // Optional: restrict to specific domain
      forceCodeForRefreshToken: true, // Force getting refresh token
      accountName: '', // Optional: pre-fill account name
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID, // iOS specific client ID
      googleServicePlistPath: '', // iOS only
      openIdSupport: true, // Enable OpenID Connect
      profileImageSize: 120, // Size of profile image
    });

    console.log('✅ Google Sign-In configured successfully');
  } catch (error) {
    console.error('❌ Failed to configure Google Sign-In:', error);
    throw error;
  }
};

/**
 * Sign in with Google using the native SDK
 */
export const signInWithGoogleMobile = async () => {
  try {
    console.log('🚀 Starting Google Sign-In (Mobile SDK)...');
    
    // Configure Google Sign-In
    configureGoogleSignIn();

    // Check if device supports Google Play Services (Android)
    if (Platform.OS === 'android') {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true,
      });
      console.log('✅ Google Play Services available');
    }

    // Sign out any existing user first (optional, for clean state)
    await GoogleSignin.signOut();
    console.log('🔄 Cleared previous sign-in state');

    // Perform the sign-in
    console.log('📱 Opening Google Sign-In...');
    const userInfo = await GoogleSignin.signIn();
    
    console.log('✅ Google Sign-In successful!');
    console.log('👤 User Info:', {
      id: userInfo.user.id,
      email: userInfo.user.email,
      name: userInfo.user.name,
      photo: userInfo.user.photo,
    });

    // Get tokens
    const tokens = await GoogleSignin.getTokens();
    console.log('🔑 Tokens received:', {
      accessToken: tokens.accessToken ? 'Yes' : 'No',
      idToken: tokens.idToken ? 'Yes' : 'No',
    });

    return {
      success: true,
      user: userInfo.user,
      tokens: tokens,
      accessToken: tokens.accessToken,
      idToken: tokens.idToken,
    };

  } catch (error) {
    console.error('❌ Google Sign-In failed:', error);
    
    // Handle specific error codes
    if (error.code === statusCodes.SIGN_IN_CANCELLED) {
      console.log('ℹ️ User cancelled the sign-in');
      return { success: false, error: 'User cancelled sign-in', cancelled: true };
    } else if (error.code === statusCodes.IN_PROGRESS) {
      console.log('ℹ️ Sign-in already in progress');
      return { success: false, error: 'Sign-in already in progress' };
    } else if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
      console.log('❌ Google Play Services not available');
      return { success: false, error: 'Google Play Services not available' };
    } else {
      console.log('❌ Unknown error:', error.message);
      return { success: false, error: error.message };
    }
  }
};

/**
 * Sign out from Google
 */
export const signOutFromGoogle = async () => {
  try {
    await GoogleSignin.signOut();
    console.log('✅ Signed out from Google');
    return { success: true };
  } catch (error) {
    console.error('❌ Failed to sign out from Google:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Check if user is currently signed in
 */
export const isSignedInToGoogle = async () => {
  try {
    const isSignedIn = await GoogleSignin.isSignedIn();
    console.log('🔍 Google Sign-In status:', isSignedIn ? 'Signed In' : 'Not Signed In');
    return isSignedIn;
  } catch (error) {
    console.error('❌ Failed to check Google Sign-In status:', error);
    return false;
  }
};

/**
 * Get current user info (if signed in)
 */
export const getCurrentGoogleUser = async () => {
  try {
    const userInfo = await GoogleSignin.signInSilently();
    console.log('✅ Got current Google user:', userInfo.user.email);
    return { success: true, user: userInfo.user };
  } catch (error) {
    console.log('ℹ️ No current Google user signed in');
    return { success: false, error: 'No user signed in' };
  }
};
