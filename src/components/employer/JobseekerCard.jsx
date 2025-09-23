import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const JobseekerCard = ({
  jobseeker,
  onPress,
  onContact,
  onViewDetails
}) => {
  const {
    user_id_fk,
    name,
    email,
    phone,
    headline,
    currentRole,
    current_location,
    years_of_experience,
    current_monthly_salary,
    max_expected_salary,
    skills = [],
    open_to_work,
    profile_photo_url,
    is_fluent_in_english,
    notice_period,
    highest_education_level
  } = jobseeker;

  const formatSalary = (salary) => {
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

  const getAvailabilityColor = (openToWork) => {
    return openToWork ? '#34C759' : '#FF9500';
  };

  const getAvailabilityText = (openToWork) => {
    return openToWork ? 'Available' : 'Not actively looking';
  };

  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => onPress?.(jobseeker)}
      activeOpacity={0.7}
    >
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.profileSection}>
          {profile_photo_url ? (
            <Image source={{ uri: profile_photo_url }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>
                {name?.charAt(0)?.toUpperCase() || 'U'}
              </Text>
            </View>
          )}
          
          <View style={styles.profileInfo}>
            <View style={styles.nameRow}>
              <Text style={styles.name} numberOfLines={1}>{name || 'Unknown'}</Text>
              <View style={[styles.availabilityBadge, { backgroundColor: getAvailabilityColor(open_to_work) }]}>
                <Text style={styles.availabilityText}>
                  {getAvailabilityText(open_to_work)}
                </Text>
              </View>
            </View>
            
            <Text style={styles.headline} numberOfLines={1}>
              {headline || currentRole || 'Professional'}
            </Text>
            
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={14} color="#666" />
              <Text style={styles.locationText} numberOfLines={1}>
                {current_location || 'Location not specified'}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onViewDetails?.(user_id_fk)}
            activeOpacity={0.7}
          >
            <MaterialIcons name="visibility" size={20} color="#007AFF" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => onContact?.(user_id_fk)}
            activeOpacity={0.7}
          >
            <MaterialIcons name="message" size={20} color="#007AFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Details Section */}
      <View style={styles.detailsSection}>
        <View style={styles.detailRow}>
          <View style={styles.detailItem}>
            <Ionicons name="briefcase-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {getExperienceText(years_of_experience)}
            </Text>
          </View>
          
          {current_monthly_salary && (
            <View style={styles.detailItem}>
              <Ionicons name="card-outline" size={16} color="#666" />
              <Text style={styles.detailText}>
                {formatSalary(current_monthly_salary)}
              </Text>
            </View>
          )}
          
          {max_expected_salary && (
            <View style={styles.detailItem}>
              <Ionicons name="trending-up-outline" size={16} color="#666" />
              <Text style={styles.detailText}>
                Expects {formatSalary(max_expected_salary)}
              </Text>
            </View>
          )}
        </View>

        {/* Additional Info Row */}
        <View style={styles.detailRow}>
          {notice_period && (
            <View style={styles.detailItem}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{notice_period}</Text>
            </View>
          )}
          
          {is_fluent_in_english && (
            <View style={styles.detailItem}>
              <Ionicons name="language-outline" size={16} color="#666" />
              <Text style={styles.detailText}>English</Text>
            </View>
          )}
          
          {highest_education_level && (
            <View style={styles.detailItem}>
              <Ionicons name="school-outline" size={16} color="#666" />
              <Text style={styles.detailText} numberOfLines={1}>
                {highest_education_level}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Skills Section */}
      {skills && skills.length > 0 && (
        <View style={styles.skillsSection}>
          <View style={styles.skillsContainer}>
            {skills.slice(0, 4).map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText} numberOfLines={1}>
                  {skill}
                </Text>
              </View>
            ))}
            {skills.length > 4 && (
              <View style={styles.skillTag}>
                <Text style={styles.skillText}>
                  +{skills.length - 4} more
                </Text>
              </View>
            )}
          </View>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 6,
    marginHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#F0F0F0',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  profileSection: {
    flexDirection: 'row',
    flex: 1,
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666',
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    flex: 1,
    marginRight: 8,
  },
  availabilityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  availabilityText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  headline: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F3F2EF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailsSection: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  skillsSection: {
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    paddingTop: 12,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  skillTag: {
    backgroundColor: '#F3F2EF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    maxWidth: 120,
  },
  skillText: {
    fontSize: 11,
    color: '#666',
    fontWeight: '500',
  },
});

export default JobseekerCard;
