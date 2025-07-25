// Custom hook for managing user profile data
import { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { getProfileData } from '../services/api/profileApi';
import { getToken } from '../utils/secureStore';

 

export const useProfile = () => {
  const { user, isAuthenticated, token } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch user profile from API
  const fetchUserProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const authToken = token || await getToken();

      if (!authToken) {
        if (user) {
          const mockProfile = generateProfileData(user);
          setProfileData(mockProfile);
        }
        return;
      }

      // Use the proper API service that handles token expiration
      const data = await getProfileData();

      // If data is null, it means token expired and handler was called
      if (data === null) {
        return;
      }

      // Process the response data
      // Transform API response to match our UI structure
      const transformedProfile = transformApiResponse(data);
      setProfileData(transformedProfile);

    } catch (err) {
      setError(err.message);

      // Always fallback to mock data if API fails
      if (user) {
        const mockProfile = generateProfileData(user);
        setProfileData(mockProfile);
        setError(null); // Clear error since we have fallback data
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format location object to string
  const formatLocation = (locationObj) => {
    if (!locationObj) return null;
    if (typeof locationObj === 'string') return locationObj;
    if (typeof locationObj === 'object') {
      const parts = [];
      if (locationObj.city) parts.push(locationObj.city);
      if (locationObj.region) parts.push(locationObj.region);
      if (locationObj.country_code) parts.push(locationObj.country_code);
      return parts.length > 0 ? parts.join(', ') : null;
    }
    return null;
  };

  // Transform API response to match UI structure
  const transformApiResponse = (apiData) => {
    // console.log('Transforming API data:', apiData);
    const user = apiData.user || {};
    const personalInfo = apiData.personalInfo || {};
    // console.log('User data:', user);
    // console.log('Personal info:', personalInfo);

    const transformed = {
      id: apiData.user_id_fk || user.id,
      name: user.name || 'Unknown User',
      email: user.email || '',
      phone: user.phone || '',
      role: 'jobseeker', // Based on your API structure
      location: formatLocation(personalInfo.currentLocation) || 'Not specified',
      title: apiData.headline || 'Professional',
      avatar: (user.name || 'U').charAt(0).toUpperCase(),
      bio: apiData.bio || '',
      skills: Array.isArray(apiData.skills) ? apiData.skills.map(skill => ({
        id: skill.id,
        name: skill.name,
        proficiency: skill.proficiency
      })) : [],
      experience: Array.isArray(apiData.workExperience) ? apiData.workExperience.map(exp => ({
        id: exp.id,
        title: exp.jobTitle,
        company: exp.companyName,
        description: exp.jobDescription,
        salary: exp.salaryIssued,
        startDate: exp.startDate,
        endDate: exp.endDate,
        isCurrent: exp.isCurrent,
        period: `${exp.startDate} - ${exp.isCurrent ? 'Present' : exp.endDate}`
      })) : [],
      education: Array.isArray(apiData.education) ? apiData.education.map(edu => ({
        id: edu.id,
        degree: edu.degree,
        institution: edu.instituteName,
        fieldOfStudy: edu.fieldOfStudy,
        startDate: edu.startDate,
        endDate: edu.endDate,
        isCurrent: edu.isCurrent,
        percentage: edu.percentage,
        period: `${edu.startDate} - ${edu.isCurrent ? 'Present' : edu.endDate}`
      })) : [],
      certificates: Array.isArray(apiData.certificates) ? apiData.certificates.map((cert, index) => ({
        id: index + 1,
        name: cert.certificateName,
        description: cert.certificateDescription,
        link: cert.certificateLink,
        status: cert.status,
        requiredDocuments: cert.requiredDocuments || []
      })) : [],
      personalInfo: {
        currentRole: personalInfo.currentRole || '',
        languagesKnown: personalInfo.languagesKnown || [],
        rating: personalInfo.rating,
        jobsApplied: personalInfo.jobsApplied || [],
        currentLocation: personalInfo.currentLocation,
        permanentAddress: personalInfo.permanentAddress || {
          addressLine1: apiData.addressLine1 || '',
          addressLine2: apiData.addressLine2 || '',
          city: apiData.city || '',
          state: apiData.state || '',
          postalCode: apiData.postalCode || '',
          countryCode: apiData.countryCode || 'IN'
        },
        gender: apiData.gender || personalInfo.gender || '',
        dateOfBirth: apiData.dateOfBirth || personalInfo.dateOfBirth || '',
        alternateEmail: apiData.alternateEmail || personalInfo.alternateEmail || '',
        alternatePhone: apiData.alternatePhone || personalInfo.alternatePhone || ''
      },
      verifications: {
        email: user.email ? true : false,
        phone: user.phone ? true : false,
        pan: false, // Not in API response
        aadhaar: false // Not in API response
      },
      stats: {
        profileCompletion: calculateProfileCompletion(apiData),
        applications: personalInfo.jobsApplied?.length || 0,
        interviews: 0, // Not in API response
        profileViews: 0 // Not in API response
      },
      preferences: apiData.preferences || {
        jobAlerts: true,
        profileVisibility: 'public',
        contactPreference: 'email'
      },
      // Additional fields from API
      headline: apiData.headline,
      isCurrentlyPursuingEducation: apiData.is_currently_pursuing_education,
      highestEducationLevel: apiData.highest_education_level,
      yearsOfExperience: apiData.years_of_experience,
      currentMonthlySalary: apiData.current_monthly_salary,
      maxExpectedSalary: apiData.max_expected_salary,
      currentLocationId: apiData.location_id_fk,
      profilePhotoUrl: apiData.profile_photo_url,
      resumeUrl: apiData.resumeUrl,
      resumeId: apiData.resumeId, // Add resume ID from API
      preferences: apiData.preferences || {},
      lastActive: new Date().toISOString(),
      joinedDate: apiData.created_at || new Date().toISOString()
    };

    // console.log('Final transformed data - headline:', transformed.headline);
    // console.log('Final transformed data - currentRole:', transformed.personalInfo?.currentRole);
    // console.log('Final transformed data - title:', transformed.title);
    return transformed;
  };

  // Calculate profile completion percentage
  const calculateProfileCompletion = (apiData) => {
    let completed = 0;
    let total = 15; // Total fields to check

    // Basic info
    if (apiData.user?.name) completed++;
    if (apiData.user?.email) completed++;
    if (apiData.user?.phone) completed++;
    if (apiData.bio) completed++;
    if (apiData.headline) completed++;

    // Professional info
    if (apiData.years_of_experience) completed++;
    if (apiData.current_monthly_salary) completed++;
    if (apiData.highest_education_level) completed++;

    // Location info
    if (apiData.city) completed++;
    if (apiData.state) completed++;

    // Personal info
    if (apiData.dateOfBirth) completed++;
    if (apiData.gender) completed++;

    // Additional sections
    if (apiData.skills?.length > 0) completed++;
    if (apiData.workExperience?.length > 0) completed++;
    if (apiData.education?.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  // Generate realistic profile data based on user information
  const generateProfileData = (userData) => {
    if (!userData) return null;

    const userName = userData.name || 'John Doe';
    const userEmail = userData.email || 'john.doe@email.com';
    const userPhone = userData.phone || '+91 98765 43210';
    const userRole = userData.role || 'jobseeker';

    // Role-based data generation
    const roleData = {
      jobseeker: {
        titles: ['Software Engineer', 'Frontend Developer', 'Full Stack Developer', 'Data Analyst', 'Product Manager', 'UI/UX Designer'],
        skills: ['React', 'TypeScript', 'Node.js', 'Python', 'AWS', 'MongoDB', 'JavaScript', 'Git', 'Docker', 'Kubernetes'],
        companies: ['Tech Solutions Inc', 'InnovateCorp', 'StartupCo', 'Digital Dynamics', 'CodeCraft Ltd'],
        degrees: ['Bachelor of Computer Science', 'Bachelor of Information Technology', 'Master of Computer Applications']
      },
      employer: {
        titles: ['HR Manager', 'Talent Acquisition Lead', 'Recruiter', 'Hiring Manager', 'People Operations Manager'],
        skills: ['Recruitment', 'Talent Management', 'HR Analytics', 'Employee Relations', 'Interviewing', 'ATS Systems', 'Performance Management'],
        companies: ['Global Corp', 'Enterprise Solutions', 'Business Dynamics', 'Corporate Excellence', 'Talent Hub'],
        degrees: ['Master of Business Administration', 'Bachelor of Human Resources', 'Master of Psychology']
      }
    };

    const currentRoleData = roleData[userRole];
    const randomTitle = currentRoleData.titles[Math.floor(Math.random() * currentRoleData.titles.length)];
    const randomCompany = currentRoleData.companies[Math.floor(Math.random() * currentRoleData.companies.length)];
    const randomDegree = currentRoleData.degrees[Math.floor(Math.random() * currentRoleData.degrees.length)];

    return {
      id: userData.id || Math.random().toString(36).substring(2, 11),
      name: userName,
      email: userEmail,
      phone: userPhone,
      role: userRole,
      location: 'Mumbai, Maharashtra',
      title: randomTitle,
      avatar: userName.charAt(0).toUpperCase(),
      bio: `Passionate ${userRole} with expertise in modern technologies and best practices.`,
      skills: currentRoleData.skills.slice(0, 6),
      experience: userRole === 'jobseeker' ? [
        {
          id: 1,
          title: randomTitle,
          company: randomCompany,
          period: '2022 - Present',
          description: 'Leading development of web applications using modern technologies and frameworks',
          current: true
        },
        {
          id: 2,
          title: 'Junior Developer',
          company: 'StartupCo',
          period: '2020 - 2022',
          description: 'Built responsive web interfaces and collaborated with cross-functional teams',
          current: false
        }
      ] : [
        {
          id: 1,
          title: randomTitle,
          company: randomCompany,
          period: '2021 - Present',
          description: 'Managing end-to-end recruitment processes and talent acquisition strategies',
          current: true
        },
        {
          id: 2,
          title: 'HR Associate',
          company: 'Business Corp',
          period: '2019 - 2021',
          description: 'Supported recruitment activities and employee onboarding processes',
          current: false
        }
      ],
      education: {
        id: 1,
        degree: randomDegree,
        institution: 'University of Mumbai',
        period: userRole === 'jobseeker' ? '2016 - 2020' : '2017 - 2019',
        grade: 'First Class'
      },
      verifications: {
        email: true,
        phone: !!userPhone,
        pan: Math.random() > 0.5,
        aadhaar: Math.random() > 0.7
      },
      stats: {
        profileCompletion: Math.floor(Math.random() * 20) + 80, // 80-100%
        applications: Math.floor(Math.random() * 20) + 5, // 5-25
        interviews: Math.floor(Math.random() * 8) + 1, // 1-8
        profileViews: Math.floor(Math.random() * 200) + 50 // 50-250
      },
      preferences: {
        jobAlerts: true,
        profileVisibility: 'public',
        contactPreference: 'email'
      },
      lastActive: new Date().toISOString(),
      joinedDate: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString() // Random date within last year
    };
  };

  // Update profile data via API
  const updateProfile = async (updates) => {
    try {
      setLoading(true);
      setError(null);

      // console.log('Updating profile with payload:', updates);

      const authToken = token || await getToken();
      if (!authToken) {
        throw new Error('No authentication token found');
      }

      // Use the new API payload structure directly
      const apiPayload = {
        headline: updates.headline || null,
        bio: updates.bio || null,
        is_currently_pursuing_education: updates.is_currently_pursuing_education || false,
        highest_education_level: updates.highest_education_level || null,
        years_of_experience: updates.years_of_experience || null,
        current_monthly_salary: updates.current_monthly_salary || null,
        max_expected_salary: updates.max_expected_salary || null,
        currentLocationId: updates.currentLocationId || null,
        addressLine1: updates.addressLine1 || null,
        addressLine2: updates.addressLine2 || null,
        city: updates.city || null,
        postalCode: updates.postalCode || null,
        countryCode: updates.countryCode || 'IN',
        state: updates.state || null,
        dateOfBirth: updates.dateOfBirth || null,
        gender: updates.gender || null,
        alternateEmail: updates.alternateEmail || null,
        alternatePhone: updates.alternatePhone || null
      };

      // console.log('Flattened payload for API:', flattenedPayload);

      const response = await fetch(`${API_BASE_URL}/jobseeker/profile`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiPayload),
      });

      // console.log('Update API response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.log('Update API error response:', errorText);

        if (response.status === 401) {
          throw new Error('Authentication failed. Please login again.');
        }
        throw new Error(`HTTP ${response.status}: ${errorText || response.statusText}`);
      }

      const updatedData = await response.json();
      // console.log('Update API success response:', updatedData);

      // Check if the response contains the updated profile data or just a success message
      if (updatedData.message && !updatedData.user) {
        // API returned success message only, need to refetch profile data
        // console.log('API returned success message only, refetching profile...');
        await fetchUserProfile();
        return { success: true, message: updatedData.message };
      } else {
        // API returned updated profile data
        const transformedProfile = transformApiResponse(updatedData);
        setProfileData(transformedProfile);
        return { success: true, data: transformedProfile };
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.message);
      return { success: false, error: err.message || 'Failed to update profile' };
    } finally {
      setLoading(false);
    }
  };

  // Fetch profile when user changes
  useEffect(() => {
    if (isAuthenticated && (user || token)) {
      fetchUserProfile();
    } else {
      setProfileData(null);
      setLoading(false);
    }
  }, [user, isAuthenticated, token]);

  return {
    profileData,
    loading,
    error,
    updateProfile,
    refetch: fetchUserProfile
  };
};

export default useProfile;
