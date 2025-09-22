import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import {
    getEmployerProfile,
    parseEmployerProfile,
    updateEmployerProfile
} from '../services/api/employerProfileService';
export const useEmployerProfile = () => {
  const { user, userType, isAuthenticated, token, logout } = useAuth();
  const router = useRouter();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // Only fetch if user is authenticated and is an employer
      if (!isAuthenticated || !token) {
        setProfileData(null);
        setLoading(false);
        return;
      }

      if (userType !== 'employer') {
        setProfileData(null);
        setLoading(false);
        return;
      }

      const data = await getEmployerProfile();
      console.log('useEmployerProfile - Raw API response:', data);
      
      // Parse the profile data using the service helper
      const parsedProfileData = parseEmployerProfile(data);
      console.log('useEmployerProfile - Parsed profile data:', parsedProfileData);
      
      setProfileData(parsedProfileData);
    } catch (err) {
      console.error('❌ Error fetching employer profile:', err);
      
      // Handle token expiration specifically
      if (err.code === 'TOKEN_EXPIRED') {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please login again.',
          [
            {
              text: 'Login',
              onPress: async () => {
                try {
                  await logout(); // Clear current session
                  router.replace('/auth/employer');
                } catch (logoutErr) {
                  console.error('Logout error:', logoutErr);
                  router.replace('/auth/employer');
                }
              }
            }
          ],
          { cancelable: false }
        );
      } else {
        setError(err.message || 'Failed to fetch profile data');
      }
      setProfileData(null);
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, userType, logout, router]);

  const updateProfile = useCallback(async (profileUpdateData) => {
    try {
      setLoading(true);
      setError(null);

      const result = await updateEmployerProfile(profileUpdateData);
      console.log('Profile update result:', result);
      
      // Refresh profile data after update
      await fetchProfile();
      
      return result;
    } catch (err) {
      console.error('❌ Error updating employer profile:', err);
      
      // Handle token expiration specifically
      if (err.code === 'TOKEN_EXPIRED') {
        Alert.alert(
          'Session Expired',
          'Your session has expired. Please login again.',
          [
            {
              text: 'Login',
              onPress: async () => {
                try {
                  await logout(); // Clear current session
                  router.replace('/auth/employer');
                } catch (logoutErr) {
                  console.error('Logout error:', logoutErr);
                  router.replace('/auth/employer');
                }
              }
            }
          ],
          { cancelable: false }
        );
      } else {
        setError(err.message || 'Failed to update profile');
      }
      throw err;
    } finally {
      setLoading(false);
    }
  }, [fetchProfile, logout, router]);

  const refetch = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    // Clear profile data immediately when user type changes
    if (user?.loginTimestamp) {
      setProfileData(null);
      setError(null);
    }

    fetchProfile();
  }, [fetchProfile, user?.loginTimestamp]); // 🔥 Added user dependency

  return {
    profileData,
    loading,
    error,
    refetch,
    updateProfile,
    // Helper functions
    isProfileComplete: () => {
      if (!profileData) return false;
      return !!(
        profileData.name &&
        profileData.companyInfo?.contactPerson &&
        profileData.companyInfo?.email &&
        profileData.companyInfo?.phoneNo
      );
    },
    hasDocuments: () => {
      if (!profileData?.documents) return false;
      return Object.values(profileData.documents).some(doc => doc !== null);
    },
    isVerified: () => {
      return profileData?.verification_status?.is_verified || false;
    }
  };
};
