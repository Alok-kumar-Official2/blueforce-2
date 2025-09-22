/**
 * Profile Completion Utility for Jobseeker Profiles
 * Inspired by the professional approach used in the web application
 */

/**
 * Calculate the completion percentage of a jobseeker profile
 * @param {Object} profileData - The profile data from API
 * @returns {number} - Completion percentage (0-100)
 */
export const calculateJobseekerProfileCompletion = (profileData) => {
  if (!profileData) return 0;

  let completedFields = 0;
  const totalEssentialFields = 6; // Core fields that make a profile usable

  // Essential Fields (60% of completion)
  // 1. Basic Profile Information
  if (profileData.user?.name && profileData.user.name.trim()) {
    completedFields++;
  }
  
  // 2. Contact Information (Phone is always verified via OTP login)
  if (profileData.user?.phone && profileData.user.phone.trim()) {
    completedFields++;
  }

  // 3. Professional Headline
  if (profileData.headline && profileData.headline.trim()) {
    completedFields++;
  }

  // 4. Profile Bio/Summary
  if (profileData.bio && profileData.bio.trim()) {
    completedFields++;
  }

  // 5. Location Information
  if (profileData.current_location?.city && profileData.current_location?.state) {
    completedFields++;
  }

  // 6. Experience Information
  if (profileData.years_of_experience && profileData.years_of_experience > 0) {
    completedFields++;
  }

  // Optional Fields that enhance profile quality (40% of completion)
  let optionalFields = 0;
  const totalOptionalFields = 8;

  // Professional Details
  if (profileData.current_monthly_salary && profileData.current_monthly_salary > 0) {
    optionalFields++;
  }

  if (profileData.highest_education_level && profileData.highest_education_level.trim()) {
    optionalFields++;
  }

  // Skills Section
  if (profileData.skills && Array.isArray(profileData.skills) && profileData.skills.length > 0) {
    optionalFields++;
  }

  // Work Experience Section
  if (profileData.workExperience && Array.isArray(profileData.workExperience) && profileData.workExperience.length > 0) {
    optionalFields++;
  }

  // Education Section
  if (profileData.education && Array.isArray(profileData.education) && profileData.education.length > 0) {
    optionalFields++;
  }

  // Certifications Section
  if (profileData.certificates && Array.isArray(profileData.certificates) && profileData.certificates.length > 0) {
    optionalFields++;
  }

  // Personal Information
  if (profileData.user?.personalInfo?.languagesKnown && 
      Array.isArray(profileData.user.personalInfo.languagesKnown) && 
      profileData.user.personalInfo.languagesKnown.length > 0) {
    optionalFields++;
  }

  // Profile Documents
  if (profileData.profile_photo_url || profileData.resumeUrl) {
    optionalFields++;
  }

  // Calculate completion: 60% for essential fields + 40% for optional fields
  const essentialPercentage = (completedFields / totalEssentialFields) * 60;
  const optionalPercentage = (optionalFields / totalOptionalFields) * 40;

  return Math.round(essentialPercentage + optionalPercentage);
};

/**
 * Check if a jobseeker profile is complete enough for job applications
 * @param {Object} profileData - The profile data
 * @returns {boolean} - true if profile is ready for applications
 */
export const isJobseekerProfileComplete = (profileData) => {
  return calculateJobseekerProfileCompletion(profileData) >= 70;
};

/**
 * Get missing essential profile fields for guidance
 * @param {Object} profileData - The profile data
 * @returns {Array<Object>} - Array of missing field objects with name and description
 */
export const getMissingJobseekerProfileFields = (profileData) => {
  if (!profileData) return [];

  const missingFields = [];

  // Essential Fields Check
  if (!profileData.user?.name || !profileData.user.name.trim()) {
    missingFields.push({
      name: 'Full Name',
      description: 'Add your complete name',
      priority: 'high',
      section: 'personal'
    });
  }

  if (!profileData.user?.phone || !profileData.user.phone.trim()) {
    missingFields.push({
      name: 'Phone Number',
      description: 'Add your contact number',
      priority: 'high',
      section: 'personal'
    });
  }

  if (!profileData.headline || !profileData.headline.trim()) {
    missingFields.push({
      name: 'Professional Headline',
      description: 'Add a professional title (e.g., "Software Engineer", "Marketing Manager")',
      priority: 'high',
      section: 'professional'
    });
  }

  if (!profileData.bio || !profileData.bio.trim()) {
    missingFields.push({
      name: 'Profile Summary',
      description: 'Write a brief summary about your professional background',
      priority: 'high',
      section: 'professional'
    });
  }

  if (!profileData.current_location?.city || !profileData.current_location?.state) {
    missingFields.push({
      name: 'Location',
      description: 'Add your current city and state',
      priority: 'high',
      section: 'personal'
    });
  }

  if (!profileData.years_of_experience || profileData.years_of_experience <= 0) {
    missingFields.push({
      name: 'Experience Level',
      description: 'Specify your years of professional experience',
      priority: 'high',
      section: 'professional'
    });
  }

  // Important Optional Fields
  if (!profileData.skills || !Array.isArray(profileData.skills) || profileData.skills.length === 0) {
    missingFields.push({
      name: 'Skills',
      description: 'Add your technical and professional skills',
      priority: 'medium',
      section: 'skills'
    });
  }

  if (!profileData.workExperience || !Array.isArray(profileData.workExperience) || profileData.workExperience.length === 0) {
    missingFields.push({
      name: 'Work Experience',
      description: 'Add your previous work experience',
      priority: 'medium',
      section: 'experience'
    });
  }

  if (!profileData.education || !Array.isArray(profileData.education) || profileData.education.length === 0) {
    missingFields.push({
      name: 'Education',
      description: 'Add your educational qualifications',
      priority: 'medium',
      section: 'education'
    });
  }

  if (!profileData.current_monthly_salary || profileData.current_monthly_salary <= 0) {
    missingFields.push({
      name: 'Current Salary',
      description: 'Add your current/expected salary range',
      priority: 'medium',
      section: 'professional'
    });
  }

  return missingFields;
};

/**
 * Get profile completion suggestions based on current state
 * @param {Object} profileData - The profile data
 * @returns {Array<Object>} - Array of suggestion objects
 */
export const getProfileCompletionSuggestions = (profileData) => {
  const completionPercentage = calculateJobseekerProfileCompletion(profileData);
  const missingFields = getMissingJobseekerProfileFields(profileData);
  
  const suggestions = [];

  if (completionPercentage < 30) {
    suggestions.push({
      type: 'urgent',
      title: 'Complete Basic Information',
      description: 'Your profile needs basic information to get started',
      action: 'Add personal details and professional headline'
    });
  } else if (completionPercentage < 50) {
    suggestions.push({
      type: 'important',
      title: 'Enhance Professional Profile',
      description: 'Add more details to make your profile stand out',
      action: 'Complete professional summary and experience details'
    });
  } else if (completionPercentage < 70) {
    suggestions.push({
      type: 'recommended',
      title: 'Add Skills and Experience',
      description: 'Make your profile more attractive to employers',
      action: 'Add skills, work experience, and education'
    });
  } else if (completionPercentage < 90) {
    suggestions.push({
      type: 'optional',
      title: 'Polish Your Profile',
      description: 'Add finishing touches for a complete profile',
      action: 'Add certifications, languages, and upload resume'
    });
  }

  return {
    completionPercentage,
    suggestions,
    missingFields: missingFields.filter(field => field.priority === 'high'),
    optionalFields: missingFields.filter(field => field.priority === 'medium')
  };
};

/**
 * Get completion status with appropriate messaging
 * @param {number} completionPercentage - The completion percentage
 * @returns {Object} - Status object with message and color
 */
export const getCompletionStatus = (completionPercentage) => {
  if (completionPercentage >= 90) {
    return {
      status: 'excellent',
      message: 'Outstanding! Your profile is complete and ready for applications.',
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    };
  } else if (completionPercentage >= 70) {
    return {
      status: 'good',
      message: 'Great! Your profile is ready for job applications.',
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    };
  } else if (completionPercentage >= 50) {
    return {
      status: 'moderate',
      message: 'Good progress! Add more details to attract employers.',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    };
  } else {
    return {
      status: 'needs_work',
      message: 'Complete your profile to start applying for jobs.',
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    };
  }
};