import { MaterialIcons } from '@expo/vector-icons';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const JobDetailsModal = ({ visible, job, onClose, onApply, isApplied = false, onWithdraw }) => {
  if (!job) return null;

  const handleApply = () => {
    if (isApplied) {
      // Show withdraw confirmation
      Alert.alert(
        'Withdraw Application',
        `Are you sure you want to withdraw your application for ${job.title}?`,
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Withdraw',
            style: 'destructive',
            onPress: () => {
              onWithdraw?.(job);
            },
          },
        ]
      );
    } else {
      // Show apply confirmation
      onApply?.(job);
    }
  };

  const formatSalary = () => {
    if (job.job_salaries?.salary_min && job.job_salaries?.salary_max) {
      return `₹${job.job_salaries.salary_min.toLocaleString()} - ₹${job.job_salaries.salary_max.toLocaleString()}`;
    }
    return 'Not Disclosed';
  };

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
            <MaterialIcons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Job Details</Text>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Job Title and Company */}
          <View style={styles.titleSection}>
            <Text style={styles.jobTitle}>{job.title}</Text>
            <Text style={styles.companyName}>{job.organisation?.name}</Text>
            <View style={styles.locationRow}>
              <MaterialIcons name="location-on" size={16} color="#6B7280" />
              <Text style={styles.location}>
                {job.location?.city}, {job.location?.region}
              </Text>
            </View>
          </View>

          {/* Job Info Cards */}
          <View style={styles.infoCards}>
            <View style={styles.infoCard}>
              <MaterialIcons name="work" size={20} color="#3B82F6" />
              <Text style={styles.infoLabel}>Employment Type</Text>
              <Text style={styles.infoValue}>{job.employment_type?.label || 'Not specified'}</Text>
            </View>

            <View style={styles.infoCard}>
              <MaterialIcons name="attach-money" size={20} color="#10B981" />
              <Text style={styles.infoLabel}>Salary</Text>
              <Text style={styles.infoValue}>{formatSalary()}</Text>
            </View>

            {job.experience_level && (
              <View style={styles.infoCard}>
                <MaterialIcons name="trending-up" size={20} color="#F59E0B" />
                <Text style={styles.infoLabel}>Experience Level</Text>
                <Text style={styles.infoValue}>{job.experience_level}</Text>
              </View>
            )}

            {job.category && (
              <View style={styles.infoCard}>
                <MaterialIcons name="category" size={20} color="#8B5CF6" />
                <Text style={styles.infoLabel}>Category</Text>
                <Text style={styles.infoValue}>{job.category.name}</Text>
              </View>
            )}
          </View>

          {/* Job Description */}
          {job.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Description</Text>
              <Text style={styles.sectionContent}>{job.description}</Text>
            </View>
          )}

          {/* Requirements */}
          {job.requirements && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Requirements</Text>
              <Text style={styles.sectionContent}>{job.requirements}</Text>
            </View>
          )}

          {/* Benefits */}
          {job.benefits && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Benefits</Text>
              <Text style={styles.sectionContent}>{job.benefits}</Text>
            </View>
          )}

          {/* Company Info */}
          {job.organisation && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About Company</Text>
              <Text style={styles.companyDescription}>
                {job.organisation.description || `${job.organisation.name} is a leading company in their industry.`}
              </Text>
              {job.organisation.website && (
                <Text style={styles.website}>Website: {job.organisation.website}</Text>
              )}
              {job.organisation.industry && (
                <Text style={styles.industry}>Industry: {job.organisation.industry}</Text>
              )}
            </View>
          )}

          {/* Job Meta Info */}
          <View style={styles.metaSection}>
            <Text style={styles.metaTitle}>Job Information</Text>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Job ID:</Text>
              <Text style={styles.metaValue}>{job.id}</Text>
            </View>
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Posted:</Text>
              <Text style={styles.metaValue}>
                {job.created_at ? new Date(job.created_at).toLocaleDateString() : '2 days ago'}
              </Text>
            </View>
            {job.expires_at && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Expires:</Text>
                <Text style={styles.metaValue}>
                  {new Date(job.expires_at).toLocaleDateString()}
                </Text>
              </View>
            )}
            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Status:</Text>
              <Text style={[styles.metaValue, styles.statusActive]}>
                {job.status || 'Active'}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Apply Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.applyButton,
              isApplied && { backgroundColor: '#DC2626' }
            ]}
            onPress={handleApply}
          >
            <MaterialIcons
              name={isApplied ? "cancel" : "send"}
              size={20}
              color="#fff"
            />
            <Text style={styles.applyButtonText}>
              {isApplied ? "Withdraw Application" : "Apply Now"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  titleSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  jobTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '500',
    color: '#3B82F6',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 4,
  },
  infoCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
  },
  companyDescription: {
    fontSize: 14,
    color: '#4B5563',
    lineHeight: 20,
    marginBottom: 8,
  },
  website: {
    fontSize: 14,
    color: '#3B82F6',
    marginBottom: 4,
  },
  industry: {
    fontSize: 14,
    color: '#6B7280',
  },
  metaSection: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  metaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
  },
  statusActive: {
    color: '#10B981',
  },
  footer: {
    padding: 20,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
  },
  applyButton: {
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  applyButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default JobDetailsModal;
