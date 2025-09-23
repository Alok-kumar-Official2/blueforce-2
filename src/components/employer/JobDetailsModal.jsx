import { Ionicons } from '@expo/vector-icons';
import {
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const { width } = Dimensions.get('window');

const JobDetailsModal = ({ visible, onClose, job, onEdit, onDelete }) => {
  if (!job) return null;

  const formatSalary = () => {
    if (job.salary?.min && job.salary?.max) {
      const symbol = job.salary?.currency_symbol || '₹';
      return `${symbol}${job.salary.min?.toLocaleString()} - ${symbol}${job.salary.max?.toLocaleString()}`;
    }
    return 'Not specified';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  const getStatus = () => {
    if (job.published_at && (!job.expires_at || new Date(job.expires_at) > new Date())) {
      return 'Active';
    }
    return 'Draft';
  };

  const getExperienceRange = () => {
    if (job.requirements?.min_experience !== undefined && job.requirements?.max_experience !== undefined) {
      return `${job.requirements.min_experience} - ${job.requirements.max_experience} years`;
    }
    return 'Not specified';
  };

  const DetailRow = ({ icon, label, value, color = '#666' }) => (
    <View style={styles.detailRow}>
      <Ionicons name={icon} size={16} color={color} />
      <View style={styles.detailContent}>
        <Text style={styles.detailLabel}>{label}</Text>
        <Text style={styles.detailValue}>{value || 'Not specified'}</Text>
      </View>
    </View>
  );

  const StatusBadge = ({ status }) => (
    <View style={[
      styles.statusBadge,
      { backgroundColor: status === 'Active' ? '#000' : '#666' }
    ]}>
      <Text style={styles.statusText}>{status || 'Active'}</Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Job Details</Text>
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={() => onEdit?.(job)} style={styles.actionButton}>
              <Ionicons name="create-outline" size={20} color={Colors.PRIMARY} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onDelete?.(job)} style={styles.actionButton}>
              <Ionicons name="trash-outline" size={20} color="#F44336" />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Job Title and Status */}
          <View style={styles.titleSection}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <StatusBadge status={getStatus()} />
          </View>

          {/* Job Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Job Description</Text>
            <Text style={styles.description}>{job.description || 'No description provided'}</Text>
          </View>

          {/* Basic Information - ONLY JobPostForm fields */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>

            <DetailRow
              icon="briefcase-outline"
              label="Employment Type"
              value={job.employment_type?.label || job.employment_type?.code || 'Not specified'}
            />

            <DetailRow
              icon="location-outline"
              label="Location"
              value={job.location ? `${job.location.city}, ${job.location.state}` : 'Not specified'}
            />

            <DetailRow
              icon="business-outline"
              label="Industry"
              value={job.job_details?.category || 'Not specified'}
            />

            <DetailRow
              icon="layers-outline"
              label="Sub Category"
              value={job.job_details?.sub_category || 'Not specified'}
            />

            <DetailRow
              icon="desktop-outline"
              label="Work Mode"
              value={job.job_details?.work_mode || 'Not specified'}
            />

            <DetailRow
              icon="time-outline"
              label="Work Shift"
              value={job.job_details?.work_shift || 'Not specified'}
            />

            <DetailRow
              icon="people-outline"
              label="Number of Openings"
              value={job.job_details?.openings || 'Not specified'}
            />

            <DetailRow
              icon="person-outline"
              label="Gender Preference"
              value={job.job_details?.gender_preference || 'Not specified'}
            />
          </View>

          {/* Experience Requirements - JobPostForm fields only */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience Requirements</Text>

            <DetailRow
              icon="star-outline"
              label="Minimum Experience"
              value={job.requirements?.min_experience !== undefined ? `${job.requirements.min_experience} years` : 'Not specified'}
            />

            <DetailRow
              icon="star-outline"
              label="Maximum Experience"
              value={job.requirements?.max_experience !== undefined ? `${job.requirements.max_experience} years` : 'Not specified'}
            />
          </View>

          {/* Salary Information - JobPostForm fields only */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salary Information</Text>

            <DetailRow
              icon="cash-outline"
              label="Minimum Salary"
              value={job.salary?.min ? `₹${job.salary.min?.toLocaleString()}` : 'Not specified'}
              color="#000"
            />

            <DetailRow
              icon="cash-outline"
              label="Maximum Salary"
              value={job.salary?.max ? `₹${job.salary.max?.toLocaleString()}` : 'Not specified'}
              color="#000"
            />
          </View>

          {/* Contact Preferences - JobPostForm fields only */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Preferences</Text>

            <View style={styles.contactRow}>
              <View style={styles.contactItem}>
                <Ionicons
                  name="call"
                  size={16}
                  color={job.contact_preferences?.call_allowed ? '#000' : '#ccc'}
                />
                <Text style={[
                  styles.contactText,
                  { color: job.contact_preferences?.call_allowed ? '#000' : '#ccc' }
                ]}>
                  Phone Calls
                </Text>
              </View>

              <View style={styles.contactItem}>
                <Ionicons
                  name="logo-whatsapp"
                  size={16}
                  color={job.contact_preferences?.whatsapp_allowed ? '#25D366' : '#ccc'}
                />
                <Text style={[
                  styles.contactText,
                  { color: job.contact_preferences?.whatsapp_allowed ? '#25D366' : '#ccc' }
                ]}>
                  WhatsApp
                </Text>
              </View>
            </View>
          </View>

          {/* Application Statistics */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Application Statistics</Text>

            <DetailRow
              icon="people-outline"
              label="Total Applications"
              value={job.application_stats?.total_applications || 0}
              color="#000"
            />

            <DetailRow
              icon="calendar-outline"
              label="Published Date"
              value={formatDate(job.published_at)}
            />

            {job.expires_at && (
              <DetailRow
                icon="time-outline"
                label="Expires At"
                value={formatDate(job.expires_at)}
              />
            )}
          </View>

          <View style={styles.bottomPadding} />
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#333',
  },
  headerActions: {
    flexDirection: 'row',
  },
  actionButton: {
    padding: scale(8),
    marginLeft: scale(8),
  },
  content: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  titleSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  jobTitle: {
    fontSize: moderateScale(20),
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: scale(12),
  },
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
  },
  statusText: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  section: {
    paddingVertical: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(12),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: verticalScale(12),
  },
  detailContent: {
    flex: 1,
    marginLeft: scale(12),
  },
  detailLabel: {
    fontSize: moderateScale(12),
    color: '#666',
    marginBottom: verticalScale(2),
  },
  detailValue: {
    fontSize: moderateScale(14),
    color: '#333',
    fontWeight: '500',
  },
  description: {
    fontSize: moderateScale(14),
    color: '#333',
    lineHeight: moderateScale(20),
  },
  highlights: {
    fontSize: moderateScale(14),
    color: '#333',
    lineHeight: moderateScale(20),
  },
  contactRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  contactText: {
    fontSize: moderateScale(14),
    marginLeft: scale(8),
    fontWeight: '500',
  },
  bottomPadding: {
    height: verticalScale(40),
  },
});

export default JobDetailsModal;
