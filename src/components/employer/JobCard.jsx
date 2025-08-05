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
              { backgroundColor: job.status === 'Active' ? '#10B981' : '#F59E0B' }
            ]}>
              <Ionicons
                name={job.status === 'Active' ? 'checkmark' : 'time'}
                size={8}
                color="#fff"
              />
              <Text style={styles.statusText}>{job.status}</Text>
            </View>
          </View>

          {/* Compact Stats Row */}
          <View style={styles.statsRow}>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#EFF6FF' }]}>
                <Ionicons name="location" size={10} color="#3B82F6" />
              </View>
              <Text style={styles.miniText}>{job.work_mode || 'Office'}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#F0FDF4' }]}>
                <Ionicons name="people" size={10} color="#10B981" />
              </View>
              <Text style={styles.miniText}>{applicationCount}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#FEF3C7' }]}>
                <Ionicons name="business" size={10} color="#F59E0B" />
              </View>
              <Text style={styles.miniText}>{job.no_of_openings || 1}</Text>
            </View>
            <View style={styles.miniStat}>
              <View style={[styles.miniIcon, { backgroundColor: '#F3E8FF' }]}>
                <Ionicons name="card" size={10} color="#8B5CF6" />
              </View>
              <Text style={styles.miniText} numberOfLines={1}>
                {formatSalary ? formatSalary(job).split(' ')[0] : 'N/A'}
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
            <Ionicons name="ellipsis-vertical" size={14} color="#6B7280" />
          </View>
        </TouchableOpacity>
      </View>

      {/* Single Line Description */}
      <Text style={styles.description} numberOfLines={1}>
        {job.description}
      </Text>

      {/* Compact Footer */}
      <View style={styles.footer}>
        <Text style={styles.employmentText}>
          {job.employment_type_code_fk || job.type || 'Full-time'}
        </Text>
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
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#F3F4F6',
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
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: moderateScale(15),
    fontWeight: '600',
    color: '#111827',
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
    color: '#6B7280',
    fontWeight: '500',
  },
  menuButton: {
    padding: scale(2),
  },
  menuIconContainer: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(6),
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
  },
  description: {
    fontSize: moderateScale(13),
    color: '#6B7280',
    marginBottom: verticalScale(8),
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  employmentText: {
    fontSize: moderateScale(11),
    color: '#3B82F6',
    fontWeight: '500',
  },
  dateText: {
    fontSize: moderateScale(10),
    color: '#9CA3AF',
  },
});

export default JobCard;
