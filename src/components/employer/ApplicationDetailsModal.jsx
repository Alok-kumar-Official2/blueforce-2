import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import { getApplicationById, updateApplicationStatus } from '../../services/api/employerApplicationApi';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const ApplicationDetailsModal = ({ visible, onClose, applicationId, onStatusUpdate }) => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);

  // Load application details when modal opens
  useEffect(() => {
    if (visible && applicationId) {
      loadApplicationDetails();
    }
  }, [visible, applicationId]);

  const loadApplicationDetails = async () => {
    try {
      setLoading(true);
      const response = await getApplicationById(applicationId);
      setApplication(response);
    } catch (error) {
      Alert.alert('Error', 'Failed to load application details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      setUpdating(true);
      await updateApplicationStatus(applicationId, newStatus);
      
      // Update local state
      setApplication(prev => ({ ...prev, status: newStatus }));
      
      // Notify parent component
      if (onStatusUpdate) {
        onStatusUpdate(applicationId, newStatus);
      }
      
      Alert.alert('Success', `Application ${newStatus} successfully.`);
    } catch (error) {
      Alert.alert('Error', 'Failed to update application status. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied': return '#2196F3';
      case 'reviewed': return '#FF9800';
      case 'accepted': return '#4CAF50';
      case 'rejected': return '#F44336';
      default: return '#666';
    }
  };

  const renderEducation = () => {
    if (!application?.applicant?.education?.length) {
      return (
        <Text style={styles.noDataText}>No education information available</Text>
      );
    }

    return application.applicant.education.map((edu, index) => (
      <View key={index} style={styles.educationItem}>
        <Text style={styles.educationLevel}>{edu.education_level}</Text>
        <Text style={styles.educationField}>{edu.field_of_study}</Text>
        <Text style={styles.educationInstitution}>{edu.institution_name}</Text>
        <View style={styles.educationMeta}>
          <Text style={styles.educationYear}>
            {edu.start_year} - {edu.is_current ? 'Present' : edu.end_year}
          </Text>
          {edu.marks && <Text style={styles.educationMarks}>Marks: {edu.marks}</Text>}
        </View>
      </View>
    ));
  };

  const renderExperience = () => {
    if (!application?.applicant?.experience?.length) {
      return (
        <Text style={styles.noDataText}>No work experience available</Text>
      );
    }

    return application.applicant.experience.map((exp, index) => (
      <View key={index} style={styles.experienceItem}>
        <Text style={styles.jobTitle}>{exp.job_title}</Text>
        <Text style={styles.companyName}>{exp.company_name}</Text>
        <Text style={styles.experienceDescription}>{exp.description}</Text>
        <View style={styles.experienceMeta}>
          <Text style={styles.experienceDate}>
            {exp.start_date} - {exp.is_current ? 'Present' : exp.end_date}
          </Text>
          {exp.monthly_salary && (
            <Text style={styles.experienceSalary}>₹{exp.monthly_salary}/month</Text>
          )}
        </View>
      </View>
    ));
  };

  const renderSkills = () => {
    if (!application?.applicant?.skills?.length) {
      return (
        <Text style={styles.noDataText}>No skills listed</Text>
      );
    }

    return (
      <View style={styles.skillsContainer}>
        {application.applicant.skills.map((skill, index) => (
          <View key={index} style={styles.skillItem}>
            <Text style={styles.skillName}>{skill.name}</Text>
            <Text style={styles.skillProficiency}>{skill.proficiency}</Text>
          </View>
        ))}
      </View>
    );
  };

  if (!application && !loading) return null;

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
          <Text style={styles.headerTitle}>Application Details</Text>
          <View style={styles.placeholder} />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
            <Text style={styles.loadingText}>Loading application details...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Applicant Info */}
            <View style={styles.section}>
              <View style={styles.applicantHeader}>
                <View style={styles.avatarContainer}>
                  <Text style={styles.avatarText}>
                    {application?.applicant?.name?.charAt(0)?.toUpperCase() || 'A'}
                  </Text>
                </View>
                <View style={styles.applicantInfo}>
                  <Text style={styles.applicantName}>{application?.applicant?.name}</Text>
                  <Text style={styles.applicantEmail}>{application?.applicant?.email}</Text>
                  <Text style={styles.applicantPhone}>{application?.applicant?.phone}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(application?.status) }]}>
                  <Text style={styles.statusText}>{application?.status?.toUpperCase()}</Text>
                </View>
              </View>
            </View>

            {/* Job Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Information</Text>
              <Text style={styles.jobTitle}>{application?.job?.title}</Text>
              <Text style={styles.jobDescription}>{application?.job?.description}</Text>
              <Text style={styles.jobLocation}>{application?.job?.location}</Text>
              <Text style={styles.jobSalary}>{application?.job?.salary_range}</Text>
            </View>

            {/* Application Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Application Information</Text>
              <Text style={styles.appliedDate}>Applied: {formatDate(application?.applied_at)}</Text>
              {application?.updated_at && (
                <Text style={styles.updatedDate}>Updated: {formatDate(application?.updated_at)}</Text>
              )}
            </View>

            {/* Education */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Education</Text>
              {renderEducation()}
            </View>

            {/* Experience */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Work Experience</Text>
              {renderExperience()}
            </View>

            {/* Skills */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skills</Text>
              {renderSkills()}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
              <Text style={styles.sectionTitle}>Actions</Text>
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.acceptButton]}
                  onPress={() => handleStatusUpdate('accepted')}
                  disabled={updating || application?.status === 'accepted'}
                >
                  <Ionicons name="checkmark-circle" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Accept</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.messageButton]}
                  onPress={() => Alert.alert('Coming Soon', 'Messaging functionality will be available soon!')}
                >
                  <Ionicons name="chatbubble-outline" size={20} color="#007AFF" />
                  <Text style={[styles.actionButtonText, styles.messageButtonText]}>Message</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionButton, styles.rejectButton]}
                  onPress={() => handleStatusUpdate('rejected')}
                  disabled={updating || application?.status === 'rejected'}
                >
                  <Ionicons name="close-circle" size={20} color="#fff" />
                  <Text style={styles.actionButtonText}>Reject</Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.bottomPadding} />
          </ScrollView>
        )}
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
  placeholder: {
    width: scale(32),
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(14),
    color: '#666',
  },
  section: {
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(12),
  },
  applicantHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(16),
  },
  avatarText: {
    color: '#fff',
    fontSize: moderateScale(24),
    fontWeight: '600',
  },
  applicantInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(4),
  },
  applicantEmail: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(2),
  },
  applicantPhone: {
    fontSize: moderateScale(14),
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(16),
  },
  statusText: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: '600',
  },
  jobTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(8),
  },
  jobDescription: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(8),
    lineHeight: moderateScale(20),
  },
  jobLocation: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(4),
  },
  jobSalary: {
    fontSize: moderateScale(14),
    color: Colors.PRIMARY,
    fontWeight: '600',
  },
  appliedDate: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(4),
  },
  updatedDate: {
    fontSize: moderateScale(14),
    color: '#666',
  },
  educationItem: {
    marginBottom: verticalScale(16),
    padding: scale(12),
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
  },
  educationLevel: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(4),
  },
  educationField: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(4),
  },
  educationInstitution: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(8),
  },
  educationMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  educationYear: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  educationMarks: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  experienceItem: {
    marginBottom: verticalScale(16),
    padding: scale(12),
    backgroundColor: '#f8f9fa',
    borderRadius: scale(8),
  },
  companyName: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(4),
  },
  experienceDescription: {
    fontSize: moderateScale(14),
    color: '#666',
    marginBottom: verticalScale(8),
    lineHeight: moderateScale(18),
  },
  experienceMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  experienceDate: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  experienceSalary: {
    fontSize: moderateScale(12),
    color: Colors.PRIMARY,
    fontWeight: '600',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  skillItem: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(16),
    marginBottom: verticalScale(8),
  },
  skillName: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: '#333',
  },
  skillProficiency: {
    fontSize: moderateScale(10),
    color: '#666',
  },
  noDataText: {
    fontSize: moderateScale(14),
    color: '#999',
    fontStyle: 'italic',
    textAlign: 'center',
    paddingVertical: verticalScale(16),
  },
  actionSection: {
    padding: scale(16),
  },
  actionButtons: {
    flexDirection: 'row',
    gap: scale(8),
    flexWrap: 'wrap',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    gap: scale(8),
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  messageButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  rejectButton: {
    backgroundColor: '#F44336',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  messageButtonText: {
    color: '#007AFF',
  },
  bottomPadding: {
    height: verticalScale(40),
  },
});

export default ApplicationDetailsModal;
