import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getProfileData } from '../services/api/profileApi';
import { profileStorage } from '../services/storage/profileStorage';

// Transform API profile data to match UI expectations
const transformJobseekerProfile = (apiData, currentUser) => {
  if (!apiData) return null;

  // Use the nested user data from API response, but fallback to current user
  const userData = apiData.user || currentUser || {};
  const personalInfo = userData.personalInfo || {};

  return {
    // Basic user info (flattened for UI compatibility)
    id: userData.id || currentUser?.id,
    email: userData.email || currentUser?.email,
    name: userData.name || currentUser?.name,
    phone: userData.phone || currentUser?.phone,

    // Profile specific data
    bio: apiData.bio,
    headline: apiData.headline,
    profile_photo_url: apiData.profile_photo_url,
    resumeUrl: apiData.resumeUrl,
    aadhar_url: apiData.aadhar_url,
    pan_url: apiData.pan_url,

    // Professional info
    skills: apiData.skills || [],
    workExperience: apiData.workExperience || [],
    education: apiData.education || [],
    certificates: apiData.certificates || [],

    // Settings
    open_to_work: apiData.open_to_work,
    notice_period: apiData.notice_period,
    current_monthly_salary: apiData.current_monthly_salary,
    max_expected_salary: apiData.max_expected_salary,
    years_of_experience: apiData.years_of_experience,
    highest_education_level: apiData.highest_education_level,
    is_currently_pursuing_education: apiData.is_currently_pursuing_education,

    // Location
    current_location: apiData.current_location,

    // Personal info from nested structure
    currentRole: personalInfo.currentRole,
    languagesKnown: personalInfo.languagesKnown || [],
    gender: personalInfo.gender,
    dateOfBirth: personalInfo.dateOfBirth,
    alternateEmail: personalInfo.alternateEmail,
    alternatePhone: personalInfo.alternatePhone,
    permanentAddress: personalInfo.permanentAddress || {
      addressLine1: '',
      addressLine2: '',
      area: '',
      city: '',
      state: '',
      postalCode: '',
      country: 'IN'
    },

    // Status
    is_profile_complete: apiData.is_profile_complete,
    is_verified: apiData.is_verified,
    is_active: apiData.is_active,

    // Preferences
    preferences: apiData.preferences || {},

    // Settings
    settings: apiData.settings || {
      is_visible: 'public',
      is_salary_exp_visible: true,
      is_contact_visible: true
    },

    // Metadata
    created_at: apiData.created_at,
    updated_at: apiData.updated_at,

    // Keep original nested structure for components that need it
    user: userData,
    originalData: apiData
  };
};

export const useJobseekerProfile = () => {
  const { user, userType, isAuthenticated, token } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchProfile = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Only fetch if user is authenticated and is a jobseeker
      if (!isAuthenticated || !token) {
        setProfileData(null);
        setLoading(false);
        return;
      }

      if (userType !== 'employee') {
        setProfileData(null);
        setLoading(false);
        return;
      }

      if (!user?.id) {
        setProfileData(null);
        setLoading(false);
        return;
      }
      
      // Try to get cached data first
      const cachedData = await profileStorage.getJobseekerProfile(user.id);
      if (cachedData) {
        setProfileData(cachedData);
        setLoading(false);
        return;
      }
      
      // Fetch from API
      const data = await getProfileData();

      if (data) {
        const rawProfileData = data?.data || data;

        // Transform the profile data to match UI expectations
        const transformedProfileData = transformJobseekerProfile(rawProfileData, user);

        // Save to cache and set profile data
        if (user?.id) {
          await profileStorage.saveJobseekerProfile(transformedProfileData, user.id);
        }

        setProfileData(transformedProfileData);
      } else {
        setProfileData(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch profile data');
      setProfileData(null); // Clear data on error
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, userType, user?.id]); // 🔥 Added dependencies

  const refetch = useCallback(async () => {
    // Clear cache before refetching
    if (user?.id) {
      await profileStorage.clearJobseekerProfile(user.id);
    }
    await fetchProfile();
  }, [fetchProfile, user?.id]);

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
    refetch
  };
};

export default useJobseekerProfile;
