import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { COLORS } from '../../../constant/colors';
import { useAppliedJobs } from '../../hooks/useAppliedJobs';

const JobDetailsModal = ({ visible, job, onClose, onWithdraw, profileData }) => {
  const [applying, setApplying] = useState(false);
  
  // Use applied jobs hook
  const {
    submitJobApplication,
    withdrawJobApplication,
    refreshAppliedJobs,
    appliedJobsMap
  } = useAppliedJobs();

  if (!job) return null;

  // Check if this job is applied using the appliedJobsMap
  const jobId = job.id || job._id;
  const isApplied = appliedJobsMap.has(String(jobId));

  const handleApply = async () => {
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
            onPress: async () => {
              try {
                // For now, use the onWithdraw prop if available
                onWithdraw?.(job);
              } catch (error) {
                Alert.alert('Error', error.message || 'Failed to withdraw application');
              }
            },
          },
        ]
      );
    } else {
      // Apply for the job using the hook's function
      try {
        setApplying(true);
        await submitJobApplication(jobId);
        Alert.alert('Success', 'Application submitted successfully!');
      } catch (error) {
        Alert.alert('Error', error.message || 'Failed to submit application');
      } finally {
        setApplying(false);
      }
    }
  };

  const formatSalary = () => {
    // Handle new API structure
    if (job.salary?.min && job.salary?.max) {
      const currency = job.salary.currency === 'INR' ? '₹' : '$';
      return `${currency}${job.salary.min.toLocaleString()} - ${currency}${job.salary.max.toLocaleString()}`;
    }
    // Fallback for old API structure
    if (job.job_salaries?.salary_min && job.job_salaries?.salary_max) {
      return `₹${job.job_salaries.salary_min.toLocaleString()} - ₹${job.job_salaries.salary_max.toLocaleString()}`;
    }
    return 'Not Disclosed';
  };

  const formatLocation = () => {
    if (job.location) {
      const parts = [job.location.city, job.location.region || job.location.state, job.location.country];
      return parts.filter(Boolean).join(', ');
    }
    return 'Location not specified';
  };

  const formatRequirements = () => {
    if (typeof job.requirements === 'object' && job.requirements) {
      const parts = [];
      if (job.requirements.min_experience || job.requirements.max_experience) {
        const minExp = job.requirements.min_experience || 0;
        const maxExp = job.requirements.max_experience;
        if (maxExp && maxExp !== minExp) {
          parts.push(`Experience: ${minExp}-${maxExp} years`);
        } else {
          parts.push(`Experience: ${minExp}+ years`);
        }
      }
      if (job.requirements.deposit_required && job.requirements.deposit_required > 0) {
        parts.push(`Deposit Required: ₹${job.requirements.deposit_required}`);
      }
      return parts.join('\n') || 'No specific requirements mentioned';
    }
    return job.requirements || 'No specific requirements mentioned';
  };

  const formatSalaryDetails = () => {
    if (!job.salary) return 'Not specified';

    const parts = [];
    const currency = job.salary.currency === 'INR' ? '₹' : '$';

    if (job.salary.min && job.salary.max) {
      parts.push(`Base: ${currency}${job.salary.min.toLocaleString()} - ${currency}${job.salary.max.toLocaleString()}`);
    }

    if (job.salary.incentive && job.salary.incentive > 0) {
      parts.push(`Incentive: ${currency}${job.salary.incentive.toLocaleString()}`);
    }

    if (job.salary.earning_potential && job.salary.earning_potential > 0) {
      parts.push(`Earning Potential: ${currency}${job.salary.earning_potential.toLocaleString()}`);
    }

    if (job.salary.detail) {
      parts.push(`Details: ${job.salary.detail}`);
    }

    return parts.join('\n') || 'Not specified';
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
            <Text style={styles.companyName}>
              {job.company?.name || job.organisation?.name}
            </Text>
            <View style={styles.locationRow}>
              <MaterialIcons name="location-on" size={16} color="#6B7280" />
              <Text style={styles.location}>
                {formatLocation()}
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

            {(job.job_details?.experience_level || job.experience_level) && (
              <View style={styles.infoCard}>
                <MaterialIcons name="trending-up" size={20} color="#F59E0B" />
                <Text style={styles.infoLabel}>Experience Level</Text>
                <Text style={styles.infoValue}>
                  {job.job_details?.experience_level || job.experience_level}
                </Text>
              </View>
            )}

            {(job.job_details?.category || job.category) && (
              <View style={styles.infoCard}>
                <MaterialIcons name="category" size={20} color="#8B5CF6" />
                <Text style={styles.infoLabel}>Category</Text>
                <Text style={styles.infoValue}>
                  {job.job_details?.category || job.category?.name || job.category}
                </Text>
              </View>
            )}

            {job.job_details?.work_mode && (
              <View style={styles.infoCard}>
                <MaterialIcons name="work" size={20} color="#06B6D4" />
                <Text style={styles.infoLabel}>Work Mode</Text>
                <Text style={[styles.infoValue, { textTransform: 'capitalize' }]}>
                  {job.job_details.work_mode}
                </Text>
              </View>
            )}

            {job.job_details?.openings && (
              <View style={styles.infoCard}>
                <MaterialIcons name="people" size={20} color="#EC4899" />
                <Text style={styles.infoLabel}>Openings</Text>
                <Text style={styles.infoValue}>
                  {job.job_details.openings} position{job.job_details.openings > 1 ? 's' : ''}
                </Text>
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
              <Text style={styles.sectionContent}>{formatRequirements()}</Text>
            </View>
          )}

          {/* Salary Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salary Details</Text>
            <Text style={styles.sectionContent}>{formatSalaryDetails()}</Text>
          </View>

          {/* Job Details */}
          {job.job_details && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Details</Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Work Mode:</Text>
                  <Text style={[styles.detailValue, { textTransform: 'capitalize' }]}>
                    {job.job_details.work_mode || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Work Shift:</Text>
                  <Text style={[styles.detailValue, { textTransform: 'capitalize' }]}>
                    {job.job_details.work_shift || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Work Days:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.work_days || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Work Hours:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.work_hours || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Experience Required:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.experience_required || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Job Type:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.type || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Location Type:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.location_type || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Sub Category:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.sub_category || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>English Requirement:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.english_requirement || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Gender Preference:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.gender_preference || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Application Mode:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.application_mode || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Part Time:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.is_part_time ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Flexible:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.is_flexible ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Has Incentives:</Text>
                  <Text style={styles.detailValue}>
                    {job.job_details.has_incentives ? 'Yes' : 'No'}
                  </Text>
                </View>
                {job.job_details.job_highlights && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Highlights:</Text>
                    <Text style={styles.detailValue}>
                      {job.job_details.job_highlights}
                    </Text>
                  </View>
                )}
              </View>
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
          {(job.company || job.organisation) && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>About Company</Text>
              <Text style={styles.companyDescription}>
                {job.company?.description || job.organisation?.description ||
                 `${job.company?.name || job.organisation?.name} is a leading company in their industry.`}
              </Text>
              {(job.company?.website || job.organisation?.website) && (
                <Text style={styles.website}>
                  Website: {job.company?.website || job.organisation?.website}
                </Text>
              )}
              {(job.company?.industry_code || job.organisation?.industry) && (
                <Text style={styles.industry}>
                  Industry: {job.company?.industry_code || job.organisation?.industry}
                </Text>
              )}
              {job.company?.size && (
                <Text style={styles.industry}>
                  Company Size: {job.company.size} employees
                </Text>
              )}
            </View>
          )}

          {/* Contact Preferences */}
          {job.contact_preferences && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Contact Preferences</Text>
              <View style={styles.detailsGrid}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Call Allowed:</Text>
                  <Text style={styles.detailValue}>
                    {job.contact_preferences.call_allowed ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>WhatsApp Allowed:</Text>
                  <Text style={styles.detailValue}>
                    {job.contact_preferences.whatsapp_allowed ? 'Yes' : 'No'}
                  </Text>
                </View>
              </View>
            </View>
          )}

          {/* Job Meta Info */}
          <View style={styles.metaSection}>
            <Text style={styles.metaTitle}>Job Information</Text>

            <View style={styles.metaRow}>
              <Text style={styles.metaLabel}>Posted:</Text>
              <Text style={styles.metaValue}>
                {(job.published_at || job.created_at) ?
                  new Date(job.published_at || job.created_at).toLocaleDateString() :
                  'Recently'}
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
                Active
              </Text>
            </View>
            {job.department && (
              <View style={styles.metaRow}>
                <Text style={styles.metaLabel}>Department:</Text>
                <Text style={styles.metaValue}>
                  {job.department.name}
                </Text>
              </View>
            )}
          </View>
        </ScrollView>

        {/* Apply Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.applyButton,
              isApplied 
                ? { backgroundColor: COLORS.accent.success } 
                : applying 
                  ? { backgroundColor: COLORS.text.tertiary } 
                  : { backgroundColor: COLORS.accent.info }
            ]}
            onPress={handleApply}
            disabled={applying}
          >
            {applying ? (
              <>
                <MaterialIcons name="hourglass-empty" size={20} color={COLORS.primary.white} />
                <Text style={styles.applyButtonText}>Applying...</Text>
              </>
            ) : isApplied ? (
              <>
                <MaterialIcons name="check-circle" size={20} color={COLORS.primary.white} />
                <Text style={styles.applyButtonText}>Applied</Text>
              </>
            ) : (
              <>
                <MaterialIcons name="send" size={20} color={COLORS.primary.white} />
                <Text style={styles.applyButtonText}>Apply Now</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: COLORS.background.card,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  titleSection: {
    backgroundColor: COLORS.background.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  jobTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.text.primary,
    marginBottom: 8,
  },
  companyName: {
    fontSize: 18,
    fontWeight: '500',
    color: COLORS.primary.black,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 14,
    color: COLORS.text.secondary,
    marginLeft: 4,
  },
  infoCards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 16,
  },
  infoCard: {
    backgroundColor: COLORS.background.card,
    padding: 16,
    borderRadius: 12,
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 12,
    color: COLORS.text.tertiary,
    marginTop: 8,
    textAlign: 'center',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginTop: 4,
    textAlign: 'center',
  },
  section: {
    backgroundColor: COLORS.background.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 14,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },
  companyDescription: {
    fontSize: 14,
    color: COLORS.text.secondary,
    lineHeight: 20,
    marginBottom: 8,
  },
  website: {
    fontSize: 14,
    color: COLORS.primary.black,
    marginBottom: 4,
  },
  industry: {
    fontSize: 14,
    color: COLORS.text.tertiary,
  },
  metaSection: {
    backgroundColor: COLORS.background.card,
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  metaTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  metaLabel: {
    fontSize: 14,
    color: COLORS.text.secondary,
  },
  metaValue: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text.primary,
  },
  statusActive: {
    color: COLORS.text.primary,
  },
  footer: {
    padding: 20,
    backgroundColor: COLORS.background.card,
    borderTopWidth: 1,
    borderTopColor: COLORS.border.light,
  },
  applyButton: {
    backgroundColor: COLORS.primary.black,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  applyButtonText: {
    color: COLORS.primary.white,
    fontSize: 16,
    fontWeight: '600',
  },
  detailsGrid: {
    gap: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 4,
  },
  detailLabel: {
    fontSize: 14,
    color: COLORS.text.secondary,
    fontWeight: '500',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: COLORS.text.primary,
    fontWeight: '400',
    flex: 2,
    textAlign: 'right',
  },
});

export default JobDetailsModal;
