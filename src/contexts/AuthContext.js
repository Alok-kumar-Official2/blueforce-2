// Authentication Context
import { useRouter } from 'expo-router';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { setAuthTokenExpirationHandler } from '../services/api/client';
import { setTokenExpirationHandler } from '../services/api/profileApi';
import { profileStorage } from '../services/storage/profileStorage';
import { STORAGE_KEYS } from '../utils/constants';
import { getItem, getToken, removeItem, removeToken, saveToken, setItem } from '../utils/secureStore';

// Centralized data clearing function
const clearAllUserData = async () => {
  try {
    // Clear global login timestamp and reset expiration flag
    globalLoginTimestamp = null;
    tokenExpirationInProgress = false;

    // Clear SecureStore data
    await removeToken();
    await removeItem(STORAGE_KEYS.USER_TYPE);
    await removeItem(STORAGE_KEYS.USER_PROFILE);
    await removeItem(STORAGE_KEYS.USER_PREFERENCES);
    await removeItem(STORAGE_KEYS.SEARCH_HISTORY);

    // Clear AsyncStorage profile caches
    await profileStorage.clearAllCaches();

    // Force clear any remaining AsyncStorage data that might interfere
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const allKeys = await AsyncStorage.getAllKeys();
    const userDataKeys = allKeys.filter(key =>
      key.includes('profile') ||
      key.includes('user') ||
      key.includes('employer') ||
      key.includes('jobseeker') ||
      key.includes('auth')
    );

    if (userDataKeys.length > 0) {
      await AsyncStorage.multiRemove(userDataKeys);
    }

  } catch (error) {
    // Silent error handling for production
    throw error;
  }
};

const AuthContext = createContext();

// Global login timestamp to track fresh logins across all API services
let globalLoginTimestamp = null;
let tokenExpirationInProgress = false;

// Global token expiration handler that can be used by API services
export const handleTokenExpiration = async (authContextInstance = null) => {
  try {
    // Prevent multiple simultaneous token expiration handlers
    if (tokenExpirationInProgress) {
      return;
    }

    // Check if this is a fresh login using global timestamp (more reliable)
    const timeSinceLogin = globalLoginTimestamp ? Date.now() - globalLoginTimestamp : Infinity;

    if (timeSinceLogin < 15000) { // 15 seconds buffer for fresh logins
      return;
    }

    tokenExpirationInProgress = true;

    // Clear AuthContext state immediately if available
    if (authContextInstance) {
      authContextInstance.setToken(null);
      authContextInstance.setUser(null);
      authContextInstance.setUserType(null);
    }

    // Clear all data
    await clearAllUserData();

    // Import router dynamically to avoid circular dependencies
    const { router } = await import('expo-router');

    // Navigate immediately without alert to avoid stuck state
    router.replace('/');
    
    // Show toast message instead of alert which might cause issues
    setTimeout(() => {
      try {
        const Toast = require('react-native-toast-message').default;
        Toast.show({
          type: 'error',
          text1: 'Session Expired',
          text2: 'Please log in again',
          visibilityTime: 4000,
          position: 'top',
        });
      } catch (toastError) {
        // Fallback to alert if toast fails
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please log in again.',
          [{ text: 'OK' }],
          { cancelable: false }
        );
      }
    }, 500);
  } catch (error) {
    // Fallback navigation without logging in production
    try {
      const { router } = await import('expo-router');
      router.replace('/');
    } catch (navError) {
      // Last resort - try to reload the app
      const { Linking } = require('react-native');
      Linking.openURL('blueforce://');
    }
  } finally {
    tokenExpirationInProgress = false;
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null); // 'employee' or 'employer'
  const router = useRouter();

  useEffect(() => {
    // Set up token expiration handlers for all API services with context instance
    const contextInstance = { setToken, setUser, setUserType };
    const tokenExpirationWithContext = () => handleTokenExpiration(contextInstance);
    
    setTokenExpirationHandler(tokenExpirationWithContext);
    setAuthTokenExpirationHandler(tokenExpirationWithContext);
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const storedToken = await getToken();

      if (storedToken) {
        setToken(storedToken);

        // Restore userType from storage
        try {
          const storedUserType = await getItem(STORAGE_KEYS.USER_TYPE);
          if (storedUserType) {
            setUserType(storedUserType);
          }
        } catch (userTypeError) {
          // Clear corrupted data
          await removeItem(STORAGE_KEYS.USER_TYPE);
        }

        // Try to get user data from storage
        try {
          const storedUserData = await getItem(STORAGE_KEYS.USER_PROFILE);
          if (storedUserData && typeof storedUserData === 'object') {
            setUser(storedUserData);
          } else if (storedUserData) {
            // Clear corrupted data
            await removeItem(STORAGE_KEYS.USER_PROFILE);
            setUser(null);
          } else {
            setUser(null);
          }
        } catch (userError) {
          await removeItem(STORAGE_KEYS.USER_PROFILE);
          setUser(null);
        }
      } else {
        // No token found, ensure clean state
        setToken(null);
        setUser(null);
        setUserType(null);
      }
    } catch (error) {
      // Ensure clean state on error
      setToken(null);
      setUser(null);
      setUserType(null);
    } finally {
      setLoading(false);
    }
  };

  // Unified OTP-based Authentication for both Jobseekers and Employers
  const loginWithOTP = async (token, userData) => {
    try {
      setLoading(true);

      if (!token || !userData) {
        throw new Error('Invalid authentication data');
      }

      // CRITICAL: Clear ALL existing data first to prevent cross-contamination
      await clearAllUserData();

      // Reset state immediately after clearing
      setToken(null);
      setUser(null);
      setUserType(null);

      // Small delay to ensure cleanup is complete
      await new Promise(resolve => setTimeout(resolve, 100));

      // Save new authentication data
      await saveToken(token);
      setToken(token);

      // Verify token was saved correctly
      let savedToken = await getToken();
      let retryCount = 0;
      while (!savedToken && retryCount < 3) {
        await new Promise(resolve => setTimeout(resolve, 300));
        await saveToken(token); // Try saving again
        savedToken = await getToken();
        retryCount++;
      }

      if (!savedToken) {
        throw new Error('Failed to save authentication token');
      }

      // Determine user type from userData
      // Handle backend inconsistency: "authenticated" tokens from jobseeker endpoints should be "employee"
      let userTypeToSet;
      if (userData.userType === 'authenticated') {
        // If token says "authenticated", determine type from the login context
        userTypeToSet = userData.role === 'employer' ? 'employer' : 'employee';
        
      } else {
        userTypeToSet = userData.userType || (userData.role === 'employer' ? 'employer' : 'employee');
      }

      // Set global login timestamp for all API services
      globalLoginTimestamp = Date.now();
      tokenExpirationInProgress = false; // Reset expiration flag

      // Create clean user object with explicit user type and corrected role
      // Backend expects employees to have role=jobseeker
      const correctedRole = userTypeToSet === 'employee' ? 'jobseeker' : userData.role;

      const cleanUserData = {
        ...userData,
        role: correctedRole, // Use corrected role for backend compatibility
        userType: userTypeToSet,
        loginTimestamp: globalLoginTimestamp // Add timestamp to track login session
      };

      setUser(cleanUserData);
      setUserType(userTypeToSet);

      // Save to storage (setItem already handles JSON.stringify)
      await setItem(STORAGE_KEYS.USER_TYPE, userTypeToSet);
      await setItem(STORAGE_KEYS.USER_PROFILE, cleanUserData);


      return { success: true, user: cleanUserData, token };
    } catch (error) {
      // Ensure clean state on error
      setToken(null);
      setUser(null);
      setUserType(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (showMessages = true) => {
    try {
      if (showMessages) {
        setLoading(true);
        const Toast = require('react-native-toast-message').default;
        Toast.show({
          type: 'info',
          text1: 'Logging out...',
          text2: 'Please wait',
          autoHide: false,
        });
      }

      // Clear all data using centralized function
      await clearAllUserData();

      // Reset state
      setToken(null);
      setUser(null);
      setUserType(null);

      if (showMessages) {
        const Toast = require('react-native-toast-message').default;
        // Hide the logging out toast and show success
        Toast.hide();
        Toast.show({
          type: 'success',
          text1: 'Logout Successful',
          text2: 'You have been logged out successfully',
          visibilityTime: 2000,
          onHide: () => router.replace('/'),
        });

        // Fallback navigation in case toast doesn't trigger
        setTimeout(() => router.replace('/'), 2500);
      } else {
        router.replace('/');
      }
    } catch (error) {
      if (showMessages) {
        const Toast = require('react-native-toast-message').default;
        Toast.hide();
        Toast.show({
          type: 'error',
          text1: 'Logout Failed',
          text2: 'Failed to logout. Please try again.',
        });
      }
    } finally {
      if (showMessages) {
        setLoading(false);
      }
    }
  };

  const value = {
    user,
    token,
    loading,
    userType,
    loginWithOTP,
    logout,
    isAuthenticated: !!token,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;