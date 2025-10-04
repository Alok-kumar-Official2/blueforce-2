import { MaterialIcons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Linking,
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
  const isMountedRef = useRef(true);
  
  // Use applied jobs hook
  const {
    submitJobApplication,
    appliedJobsMap
  } = useAppliedJobs();

  // Cleanup function to prevent state updates after unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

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
        if (!isMountedRef.current) return;
        setApplying(true);
        await submitJobApplication(jobId);
        Alert.alert('Success', 'Application submitted successfully!');
      } catch (error) {
        Alert.alert('Error', error.message || 'Failed to submit application');
      } finally {
        // Only update state if component is still mounted
        if (isMountedRef.current) {
          setApplying(false);
        }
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
      // Only use city and state, no need for latitude/longitude
      const parts = [job.location.city, job.location.state];
      return parts.filter(Boolean).join(', ');
    }
    return 'Location not specified';
  };

  const formatRequirements = () => {
    if (typeof job.requirements === 'object' && job.requirements) {
      const parts = [];
      if (job.requirements.min_experience !== undefined || job.requirements.max_experience !== undefined) {
        const minExp = job.requirements.min_experience || 0;
        const maxExp = job.requirements.max_experience;
        if (maxExp && maxExp !== minExp) {
          parts.push(`${minExp}-${maxExp} years experience`);
        } else if (minExp === 0) {
          parts.push(`Fresher to ${maxExp || 2} years experience`);
        } else {
          parts.push(`${minExp}+ years experience`);
        }
      }
      return parts.join('\n') || 'No specific requirements';
    }
    return job.requirements || 'No specific requirements';
  };

  const getIndustryName = (industryCode) => {
    const industryMap = {
      'IT': 'Information Technology',
      'LG': 'Logistics & Transportation', 
      'HC': 'Healthcare',
      'ED': 'Education',
      'RT': 'Retail',
      'MF': 'Manufacturing',
      'FS': 'Financial Services',
      'RE': 'Real Estate',
      'AG': 'Agriculture',
      'CN': 'Construction'
    };
    return industryMap[industryCode] || industryCode;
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
              {job.location?.latitude && job.location?.longitude && (
                <TouchableOpacity
                  style={styles.mapsButton}
                  onPress={() => {
                    const mapsUrl = `https://www.google.com/maps?q=${job.location.latitude},${job.location.longitude}`;
                    Linking.openURL(mapsUrl).catch(err => {
                      console.error('Error opening Google Maps:', err);
                      Alert.alert('Error', 'Could not open Google Maps');
                    });
                  }}
                >
                  <MaterialIcons name="map" size={14} color={COLORS.primary.black} />
                  <Text style={styles.mapsText}>View on Maps</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {/* Compact Info Row */}
          <View style={styles.compactInfoSection}>
            <View style={styles.compactInfoRow}>
              <MaterialIcons name="attach-money" size={16} color="#10B981" />
              <Text style={styles.compactInfoText}>{formatSalary()}</Text>
            </View>
            
            <View style={styles.compactInfoRow}>
              <MaterialIcons name="work" size={16} color="#3B82F6" />
              <Text style={styles.compactInfoText}>{job.employment_type?.label || 'Not specified'}</Text>
            </View>
            
            {job.job_details?.openings && (
              <View style={styles.compactInfoRow}>
                <MaterialIcons name="people" size={16} color="#EC4899" />
                <Text style={styles.compactInfoText}>
                  {job.job_details.openings} opening{job.job_details.openings > 1 ? 's' : ''}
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



          {/* Job Details - Compact */}
          {job.job_details && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Additional Details</Text>
              <View style={styles.compactDetailsGrid}>
                {job.job_details.work_mode && (
                  <View style={styles.compactDetailItem}>
                    <MaterialIcons name="business" size={16} color="#6B7280" />
                    <Text style={styles.compactDetailText}>
                      {job.job_details.work_mode === 'office' ? 'Work from Office' : 
                       job.job_details.work_mode === 'remote' ? 'Work from Home' :
                       job.job_details.work_mode === 'hybrid' ? 'Hybrid Work' :
                       job.job_details.work_mode}
                    </Text>
                  </View>
                )}
                
                {job.job_details.work_shift && (
                  <View style={styles.compactDetailItem}>
                    <MaterialIcons name="schedule" size={16} color="#6B7280" />
                    <Text style={styles.compactDetailText}>
                      {job.job_details.work_shift === 'day' ? 'Day Shift' :
                       job.job_details.work_shift === 'night' ? 'Night Shift' :
                       job.job_details.work_shift === 'flexible' ? 'Flexible Hours' :
                       job.job_details.work_shift}
                    </Text>
                  </View>
                )}
                
                {job.job_details.gender_preference && job.job_details.gender_preference !== 'any' && (
                  <View style={styles.compactDetailItem}>
                    <MaterialIcons name="person" size={16} color="#6B7280" />
                    <Text style={styles.compactDetailText}>
                      {job.job_details.gender_preference === 'male' ? 'Male candidates preferred' :
                       job.job_details.gender_preference === 'female' ? 'Female candidates preferred' :
                       job.job_details.gender_preference}
                    </Text>
                  </View>
                )}
                
                {job.job_details.industry && (
                  <View style={styles.compactDetailItem}>
                    <MaterialIcons name="domain" size={16} color="#6B7280" />
                    <Text style={styles.compactDetailText}>
                      {getIndustryName(job.job_details.industry)}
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
              
              {/* Company Website */}
              {(job.company?.website || job.organisation?.website) && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Website:</Text>
                  <Text style={[styles.detailValue, { color: COLORS.primary.black }]}>
                    {job.company?.website || job.organisation?.website}
                  </Text>
                </View>
              )}
              
              {/* Industry */}
              {(job.company?.industry_code || job.organisation?.industry) && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Industry:</Text>
                  <Text style={styles.detailValue}>
                    {getIndustryName(job.company?.industry_code || job.organisation?.industry)}
                  </Text>
                </View>
              )}
              
              {/* Company Size */}
              {job.company?.size && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Company Size:</Text>
                  <Text style={styles.detailValue}>
                    {job.company.size} employee{job.company.size > 1 ? 's' : ''}
                  </Text>
                </View>
              )}
              
              {/* Agency Status */}
              {job.company?.is_agency !== undefined && (
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Agency:</Text>
                  <Text style={styles.detailValue}>
                    {job.company.is_agency ? 'Yes' : 'No'}
                  </Text>
                </View>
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
                {(job.published_at || job.created_at || job.postedAt) ?
                  new Date(job.published_at || job.created_at || job.postedAt).toLocaleDateString() :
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
  compactInfoSection: {
    backgroundColor: COLORS.background.card,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  compactInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  compactInfoText: {
    fontSize: 14,
    color: COLORS.text.primary,
    marginLeft: 8,
    fontWeight: '500',
  },
  mapsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: COLORS.background.secondary,
    borderRadius: 6,
  },
  mapsText: {
    fontSize: 12,
    color: COLORS.primary.black,
    marginLeft: 4,
    fontWeight: '500',
  },
  compactDetailsGrid: {
    gap: 8,
  },
  compactDetailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  compactDetailText: {
    fontSize: 14,
    color: COLORS.text.primary,
    marginLeft: 8,
    flex: 1,
  },
});

export default JobDetailsModal;
