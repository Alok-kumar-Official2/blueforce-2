// Authentication Context
import { useRouter } from 'expo-router';
import { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { login as apiLogin, signup as apiSignup, setAuthTokenExpirationHandler } from '../services/api/client';
import { setTokenExpirationHandler } from '../services/api/profileApi';
import { getToken, removeToken, saveToken } from '../utils/secureStore';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [userType, setUserType] = useState(null); // 'employee' or 'employer'
  const router = useRouter();

  useEffect(() => {
    // Set up token expiration handlers for all API services
    setTokenExpirationHandler(handleTokenExpiration);
    setAuthTokenExpirationHandler(handleTokenExpiration);
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const storedToken = await getToken();
      if (storedToken) {
        setToken(storedToken);
        // TODO: Fetch user profile with token
        // const userProfile = await fetchUserProfile();
        // setUser(userProfile);
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await apiLogin(credentials);

      if (response && response.token) {
        await saveToken(response.token);
        setToken(response.token);
        setUser(response.user);
        setUserType('employee'); // Set user type for employee login
        return response;
      } else {
        throw new Error('Login failed. Please try again.');
      }
    } catch (error) {
      // Don't modify the error message - pass it through as-is
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (userData) => {
    try {
      setLoading(true);
      const response = await apiSignup(userData);

      if (response && response.token) {
        await saveToken(response.token);
        setToken(response.token);
        setUser(response.user);
        setUserType('employee'); // Set user type for employee signup
        return response;
      } else {
        throw new Error('Registration failed. Please try again.');
      }
    } catch (error) {
      // Don't modify the error message - pass it through as-is
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Employer Authentication Functions
  const employerLogin = async (credentials) => {
    try {
      setLoading(true);
      const { employerLogin: apiEmployerLogin } = await import('../services/api/client');
      const response = await apiEmployerLogin(credentials);

      if (response && response.token) {
        await saveToken(response.token);
        setToken(response.token);
        setUser(response.user || response.organization);
        setUserType('employer'); // Set user type for employer login
        return response;
      } else {
        throw new Error('Login failed. Please try again.');
      }
    } catch (error) {
      // Don't modify the error message - pass it through as-is
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const employerSignup = async (userData) => {
    try {
      setLoading(true);
      const { employerSignup: apiEmployerSignup } = await import('../services/api/client');
      const response = await apiEmployerSignup(userData);

      if (response && response.token) {
        await saveToken(response.token);
        setToken(response.token);
        setUser(response.user || response.organization);
        setUserType('employer'); // Set user type for employer signup
        return response;
      } else {
        throw new Error('Registration failed. Please try again.');
      }
    } catch (error) {
      // Don't modify the error message - pass it through as-is
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const googleSignIn = async () => {
    try {
      setLoading(true);
      const result = await signInWithGoogleImproved();

      if (result.success && result.token) {
        // Backend JWT token received
        await saveToken(result.token);
        setToken(result.token);
        setUser(result.user);
        setUserType('employee'); // Google Sign-In is for employees/jobseekers

        return {
          token: result.token,
          user: result.user,
          googleTokens: result.googleTokens,
        };
      } else {
        throw new Error('Google Sign-In failed - no token received from backend');
      }
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async (showMessages = true) => {
    try {
      if (showMessages) {
        setLoading(true);
        // Show "Logging out..." toast
        const Toast = require('react-native-toast-message').default;
        Toast.show({
          type: 'info',
          text1: 'Logging out...',
          text2: 'Please wait',
          autoHide: false,
        });
      }

      await removeToken();
      setToken(null);
      setUser(null);
      setUserType(null); // Clear user type on logout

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

  const handleTokenExpiration = () => {
    Alert.alert(
      'Session Expired',
      'Your session has expired. Please log in again.',
      [
        {
          text: 'Login',
          onPress: async () => {
            await removeToken();
            setToken(null);
            setUser(null);
            router.push('/');
          },
        },
      ]
    );
  };

  const value = {
    user,
    token,
    loading,
    userType,
    login,
    signup,
    employerLogin,
    employerSignup,
    googleSignIn,
    logout,
    handleTokenExpiration,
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