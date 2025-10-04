import { Ionicons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';

const JobseekerCard = ({
  jobseeker,
  application, // For application data when used in employer home/jobs
  onPress,
  onContact,
  onViewDetails,
  onStatusUpdate, // For updating application status
  showApplicationStatus = false,
  showJobTitle = false,
  showStatusUpdateButton = false
}) => {
  // Handle both jobseeker search data and application data
  let data, applicantData, applicationMeta;
  
  if (jobseeker) {
    // For jobseeker search results
    data = jobseeker;
    applicantData = jobseeker;
    applicationMeta = {};
  } else if (application) {
    // For application data - applicant info is nested in application.applicant
    data = application;
    applicantData = application.applicant || {};
    applicationMeta = {
      status: application.status,
      applied_at: application.applied_at,
      created_at: application.created_at,
      job: application.job
    };
  } else {
    data = {};
    applicantData = {};
    applicationMeta = {};
  }

  // For applications, also get job info
  const jobInfo = applicationMeta.job || {};
  const jobTitle = jobInfo?.title || application?.job_title;

  // Helper function to format location objects into strings
  const formatLocation = (location) => {
    if (!location) return 'Location not specified';
    
    // If it's already a string, return it
    if (typeof location === 'string') return location;
    
    // If it's an object with city/state properties
    if (typeof location === 'object') {
      const parts = [];
      if (location.city) parts.push(location.city);
      if (location.state) parts.push(location.state);
      if (location.country) parts.push(location.country);
      
      if (parts.length > 0) {
        return parts.join(', ');
      }
    }
    
    return 'Location not specified';
  };

  // Use applicant data for display - works for both jobseeker search and applications
  const displayName = applicantData.name || 'Unknown';
  const displayTitle = applicantData.headline || applicantData.current_role || 'Professional';
  const displayLocation = formatLocation(applicantData.current_location || applicantData.location);
  const displayPhoto = applicantData.profile_photo_url || applicantData.photo_url;
  const displayExperience = applicantData.years_of_experience || applicantData.experience_years;
  const displaySalary = applicantData.max_expected_salary || applicantData.expected_salary;
  const displaySkills = applicantData.skills || [];
  const displayEmail = applicantData.email;
  const displayPhone = applicantData.phone;
  const displayOpenToWork = applicantData.open_to_work;  const formatSalary = (salary) => {
    if (!salary) return 'Not disclosed';
    if (salary >= 100000) {
      return `₹${(salary / 100000).toFixed(1)}L`;
    }
    return `₹${(salary / 1000).toFixed(0)}K`;
  };

  const getExperienceText = (years) => {
    if (!years) return 'Fresher';
    if (years === 1) return '1 year';
    return `${years} years`;
  };

  const getAvailabilityIcon = (openToWork) => {
    return openToWork ? '🟢' : '⚫';
  };

  const getAvailabilityText = (openToWork) => {
    return openToWork ? 'Available' : 'Not Available';
  };

  const getSkillsText = () => {
    const skillsArray = Array.isArray(displaySkills) ? displaySkills : [];
    if (skillsArray.length === 0) return 'No skills listed';
    if (skillsArray.length <= 2) {
      return skillsArray.join(', ');
    }
    return `${skillsArray[0]}, ${skillsArray[1]}`;
  };

  const getApplicationStatus = () => {
    if (!showApplicationStatus || !applicationMeta.status) return null;
    
    const getStatusColor = (status) => {
      switch (status?.toLowerCase()) {
        case 'applied':
        case 'pending':
          return '#007AFF';
        case 'shortlisted':
          return '#FF9500';
        case 'interviewed':
          return '#8E44AD';
        case 'hired':
          return '#34C759';
        case 'rejected':
          return '#FF3B30';
        default:
          return '#8E8E93';
      }
    };

    const getStatusText = (status) => {
      switch (status?.toLowerCase()) {
        case 'applied':
        case 'pending':
          return 'New';
        case 'shortlisted':
          return 'Shortlisted';
        case 'interviewed':
          return 'Interviewed';
        case 'hired':
          return 'Hired';
        case 'rejected':
          return 'Rejected';
        default:
          return 'Pending';
      }
    };

    return {
      color: getStatusColor(applicationMeta.status),
      text: getStatusText(applicationMeta.status)
    };
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'Recently';

    try {
      const applicationDate = new Date(timestamp);
      const now = new Date();
      const diffTime = now.getTime() - applicationDate.getTime();
      
      if (diffTime < 0) return 'Recently';
      
      const diffMinutes = Math.floor(diffTime / (1000 * 60));
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      const today = new Date();
      const isToday = applicationDate.toDateString() === today.toDateString();
      
      if (isToday) {
        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        return `${diffHours}h ago`;
      }
      
      if (diffDays === 1) return '1d ago';
      return `${diffDays}d ago`;
      
    } catch (error) {
      return 'Recently';
    }
  };

  const applicationStatus = getApplicationStatus();

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onViewDetails?.(applicantData.user_id_fk || applicantData.id || data.id)}
      activeOpacity={0.7}
    >
      {/* Main content row - similar to job card */}
      <View style={styles.mainRow}>
        {/* Profile Photo */}
        <View style={styles.photoContainer}>
          {displayPhoto ? (
            <Image source={{ uri: displayPhoto }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {displayName?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          )}
        </View>
        
        {/* Candidate Info */}
        <View style={styles.candidateInfo}>
          <Text style={styles.name} numberOfLines={1}>
            {displayName}
          </Text>
          <Text style={styles.headline} numberOfLines={1}>
            {displayTitle}
          </Text>
          <Text style={styles.location} numberOfLines={1}>
            {displayLocation}
          </Text>
          {showJobTitle && jobTitle && (
            <Text style={styles.jobTitle} numberOfLines={1}>
              Applied for: {jobTitle}
            </Text>
          )}
          {!showApplicationStatus && (
            <Text style={styles.expectedSalary} numberOfLines={1}>
              {formatSalary(displaySalary)}
            </Text>
          )}
        </View>
        
        {/* Right Column: Experience, Availability/Status, Skills */}
        <View style={styles.rightColumn}>
          {/* Time ago for applications or Experience for search */}
          <Text style={styles.experience}>
            {showApplicationStatus ? formatTimeAgo(applicationMeta.applied_at || applicationMeta.created_at) : getExperienceText(displayExperience)}
          </Text>
          
          {/* Application Status or Availability */}
          {showApplicationStatus && applicationStatus ? (
            <View style={[styles.statusBadge, { backgroundColor: applicationStatus.color }]}>
              <Text style={styles.statusText}>
                {applicationStatus.text}
              </Text>
            </View>
          ) : (
            <View style={styles.availabilityRow}>
              <Text style={styles.availabilityIcon}>
                {getAvailabilityIcon(displayOpenToWork)}
              </Text>
              <Text style={styles.availabilityText}>
                {getAvailabilityText(displayOpenToWork)}
              </Text>
            </View>
          )}
          
          {/* Skills or Update Status Button */}
          {showStatusUpdateButton && onStatusUpdate ? (
            <TouchableOpacity
              style={styles.statusUpdateButton}
              onPress={(e) => {
                e.stopPropagation();
                onStatusUpdate(application);
              }}
              activeOpacity={0.7}
            >
              <Ionicons name="create-outline" size={12} color="#007AFF" />
              <Text style={styles.statusUpdateText}>Update</Text>
            </TouchableOpacity>
          ) : (
            <Text style={styles.skills} numberOfLines={1}>
              {getSkillsText()}
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.background.card,
    borderRadius: 6,
    padding: 8,
    marginVertical: 3,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.08,
    shadowRadius: 1,
    elevation: 1,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  photoContainer: {
    marginRight: 8,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  candidateInfo: {
    flex: 1,
    marginRight: 8,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 1,
  },
  headline: {
    fontSize: 13,
    color: COLORS.text.secondary,
    marginBottom: 1,
  },
  location: {
    fontSize: 11,
    color: COLORS.text.tertiary,
    marginBottom: 2,
  },
  expectedSalary: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  rightColumn: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  experience: {
    fontSize: 10,
    color: COLORS.text.tertiary,
    marginBottom: 4,
    textAlign: 'right',
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  availabilityIcon: {
    fontSize: 6,
    marginRight: 2,
  },
  availabilityText: {
    fontSize: 9,
    color: COLORS.text.secondary,
  },
  skills: {
    fontSize: 9,
    color: COLORS.text.secondary,
    textAlign: 'right',
    maxWidth: 80,
  },
  jobTitle: {
    fontSize: 11,
    color: COLORS.text.tertiary,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 60,
    alignItems: 'center',
    marginBottom: 4,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  statusUpdateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0F8FF',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
    minWidth: 60,
    justifyContent: 'center',
  },
  statusUpdateText: {
    fontSize: 8,
    color: '#007AFF',
    marginLeft: 2,
    fontWeight: '500',
  },
});

export default JobseekerCard;
