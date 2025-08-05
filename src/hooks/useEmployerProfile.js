import { useCallback, useEffect, useState } from 'react';
import { getEmployerProfileData } from '../services/api/employerUploadApi';

export const useEmployerProfile = () => {
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getEmployerProfileData();
      console.log('useEmployerProfile - Raw API response:', data);
      const profileData = data?.data || data;
      console.log('useEmployerProfile - Processed profile data:', profileData);
      setProfileData(profileData);
    } catch (err) {
      console.error('Error fetching employer profile:', err);
      setError(err.message || 'Failed to fetch profile data');
    } finally {
      setLoading(false);
    }
  }, []);

  const refetch = useCallback(async () => {
    await fetchProfile();
  }, [fetchProfile]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  return {
    profileData,
    loading,
    error,
    refetch,
  };
};
