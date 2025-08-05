import { useState } from 'react';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { googleSignInService } from '../services/auth/googleSignIn';
import { useAuth } from '../contexts/AuthContext';

/**
 * Custom hook for Google Sign-In functionality
 * 
 * Provides:
 * - signInWithGoogle: Function to initiate Google Sign-In
 * - loading: Loading state during sign-in process
 * - error: Error state if sign-in fails
 */
export const useGoogleSignIn = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const router = useRouter();
  const { setUser, setToken } = useAuth();

  /**
   * Sign in with Google
   * @param {string} userType - 'employee' or 'employer'
   */
  const signInWithGoogle = async (userType = 'employee') => {
    try {
      setLoading(true);
      setError(null);

      console.log(`Starting Google Sign-In for ${userType}...`);

      // Step 1: Sign in with Google + Supabase
      const result = await googleSignInService.signIn();

      if (!result.success) {
        throw new Error('Google Sign-In failed');
      }

      console.log('Google Sign-In successful, processing user data...');

      // Step 2: Extract user information
      const { user, session, googleUser } = result;

      // Step 3: Create user profile data
      const userData = {
        id: user.id,
        email: user.email,
        name: googleUser.name,
        avatar: googleUser.photo,
        provider: 'google',
        userType: userType,
        // Add any additional fields you need
        phone: null, // Google doesn't provide phone by default
        verified: true, // Google accounts are pre-verified
      };

      // Step 4: Update auth context
      setUser(userData);
      setToken(session.access_token);

      // Step 5: Navigate based on user type
      const redirectPath = userType === 'employer' ? '/employer/Home' : '/(tabs)/Home';
      
      console.log(`Redirecting to ${redirectPath}...`);
      router.push(redirectPath);

      // Step 6: Show success message
      Alert.alert(
        'Welcome!', 
        `Signed in successfully as ${userData.name}`,
        [{ text: 'OK' }]
      );

      return {
        success: true,
        user: userData,
        session: session,
      };

    } catch (error) {
      console.error('Google Sign-In error:', error);
      setError(error.message);

      // Show user-friendly error messages
      let errorMessage = 'Google Sign-In failed. Please try again.';
      
      if (error.message.includes('cancelled')) {
        errorMessage = 'Sign-in was cancelled.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message.includes('Play Services')) {
        errorMessage = 'Google Play Services not available.';
      }

      Alert.alert('Sign-In Failed', errorMessage);

      return {
        success: false,
        error: error.message,
      };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Sign out from Google
   */
  const signOutFromGoogle = async () => {
    try {
      setLoading(true);
      await googleSignInService.signOut();
      
      // Clear auth context
      setUser(null);
      setToken(null);
      
      // Navigate to login
      router.push('/auth');
      
      return { success: true };
    } catch (error) {
      console.error('Google Sign-Out error:', error);
      Alert.alert('Sign-Out Failed', 'Failed to sign out. Please try again.');
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  return {
    signInWithGoogle,
    signOutFromGoogle,
    loading,
    error,
  };
};
