import { Ionicons } from '@expo/vector-icons';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const JobCard = ({
  job,
  applicationCount = 0,
  onPress,
  onMenuPress,
  formatSalary,
  formatDate
}) => {
  // Helper functions to extract data from new API format
  const getWorkMode = () => {
    return job.job_details?.work_mode || 'office';
  };

  const getOpenings = () => {
    return job.job_details?.openings || 1;
  };

  const getSalaryRange = () => {
    if (job.salary?.min && job.salary?.max) {
      return `₹${(job.salary.min / 1000)}K-${(job.salary.max / 1000)}K`;
    }
    return 'Not specified';
  };

  const getEmploymentType = () => {
    return job.employment_type?.label || job.employment_type?.code || 'Full-time';
  };

  const getExperienceRange = () => {
    if (job.requirements?.min_experience !== undefined && job.requirements?.max_experience !== undefined) {
      return `${job.requirements.min_experience}-${job.requirements.max_experience} yrs`;
    }
    return 'Any';
  };

  const getStatus = () => {
    // Determine status based on published_at and expires_at
    if (job.published_at && (!job.expires_at || new Date(job.expires_at) > new Date())) {
      return 'Active';
    }
    return 'Draft';
  };

  const status = getStatus();

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={() => onPress(job.id, 'view')}
      activeOpacity={0.8}
    >
      {/* Compact Header */}
      <View style={styles.header}>
        <View style={styles.leftSection}>
          <View style={styles.titleRow}>
            <View style={styles.jobIconContainer}>
              <Ionicons name="briefcase" size={14} color="#fff" />
            </View>
            <Text style={styles.title} numberOfLines={1}>
              {job.title}
            </Text>
            <View style={[
              styles.statusBadge,
              { backgroundColor: status === 'Active' ? '#000' : '#666' }
            ]}>
              <Ionicons
                name={status === 'Active' ? 'checkmark' : 'time'}
                size={8}
                color="#fff"
              />
              <Text style={styles.statusText}>{status}</Text>
            </View>
          </View>

          {/* Compact Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#f5f5f5' }]}>
                <Ionicons name="location" size={10} color="#000" />
              </View>
              <Text style={styles.miniText}>{getWorkMode()}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#f5f5f5' }]}>
                <Ionicons name="people" size={10} color="#000" />
              </View>
              <Text style={styles.miniText}>{applicationCount}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#f5f5f5' }]}>
                <Ionicons name="business" size={10} color="#000" />
              </View>
              <Text style={styles.miniText}>{getOpenings()}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#f5f5f5' }]}>
                <Ionicons name="card" size={10} color="#000" />
              </View>
              <Text style={styles.miniText} numberOfLines={1}>
                {getSalaryRange()}
              </Text>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.menuButton}
          onPress={(e) => {
            e.stopPropagation();
            onMenuPress(job.id);
          }}
        >
          <View style={styles.menuIconContainer}>
            <Ionicons name="ellipsis-vertical" size={14} color="#000" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Single Line Description */}
      <Text style={styles.description} numberOfLines={1}>
        {job.description}
      </Text>

      {/* Experience and Employment Type Row */}
      <View style={styles.footer}>
        <View style={styles.footerLeft}>
          <View style={styles.experienceBadge}>
            <Ionicons name="school" size={10} color="#666" />
            <Text style={styles.experienceText}>{getExperienceRange()}</Text>
          </View>
          <Text style={styles.employmentText}>
            {getEmploymentType()}
          </Text>
        </View>
        <Text style={styles.dateText}>
          {formatDate ? formatDate(job.created_at) : 'Recently'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
    borderRadius: scale(12),
    padding: scale(14),
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
    borderWidth: 1,
    borderColor: '#e5e5e5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(8),
  },
  leftSection: {
    flex: 1,
    marginRight: scale(10),
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(6),
    gap: scale(8),
  },
  jobIconContainer: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(6),
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#000',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    borderRadius: scale(8),
    gap: scale(3),
  },
  statusText: {
    fontSize: moderateScale(9),
    fontWeight: '600',
    color: '#fff',
  },
  statsRow: {
    flexDirection: 'row',
    gap: scale(8),
  },
  miniStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  miniIcon: {
    width: scale(16),
    height: scale(16),
    borderRadius: scale(3),
    justifyContent: 'center',
    alignItems: 'center',
  },
  miniText: {
    fontSize: moderateScale(11),
    color: '#333',
    fontWeight: '500',
  },
  menuButton: {
    padding: scale(2),
  },
  menuIconContainer: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(6),
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(13),
    color: '#666',
    marginBottom: verticalScale(8),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  experienceBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(3),
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(2),
    backgroundColor: '#f5f5f5',
    borderRadius: scale(6),
  },
  experienceText: {
    fontSize: moderateScale(10),
    color: '#666',
    fontWeight: '500',
  },
  employmentText: {
    fontSize: moderateScale(11),
    color: '#000',
    fontWeight: '500',
  },
  dateText: {
    fontSize: moderateScale(10),
    color: '#999',
  },
});

export default JobCard;
