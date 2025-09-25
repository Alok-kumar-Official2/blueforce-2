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
            <Text style={styles.skillName}>{skill}</Text>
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
              <Text style={styles.companyName}>{application?.job?.company_name}</Text>
              <Text style={styles.jobDescription}>{application?.job?.description}</Text>
              <Text style={styles.jobLocation}>{application?.job?.location}</Text>
              <Text style={styles.jobSalary}>
                ₹{application?.job?.min_salary?.toLocaleString()} - ₹{application?.job?.max_salary?.toLocaleString()}/month
              </Text>
            </View>

            {/* Application Info */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Application Information</Text>
              <Text style={styles.appliedDate}>Applied: {formatDate(application?.applied_at)}</Text>
              {application?.updated_at && (
                <Text style={styles.updatedDate}>Updated: {formatDate(application?.updated_at)}</Text>
              )}
            </View>

            {/* Skills */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Skills</Text>
              {renderSkills()}
            </View>

            {/* Resume */}
            {application?.applicant?.resume_url && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Resume</Text>
                <TouchableOpacity 
                  style={styles.resumeButton}
                  onPress={() => {
                    // Add resume viewing functionality
                    Alert.alert('Resume', 'Resume viewing functionality to be implemented');
                  }}
                >
                  <Ionicons name="document-text" size={20} color={Colors.PRIMARY} />
                  <Text style={styles.resumeButtonText}>View Resume</Text>
                </TouchableOpacity>
              </View>
            )}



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
  companyName: {
    fontSize: moderateScale(14),
    color: Colors.PRIMARY,
    fontWeight: '600',
    marginBottom: verticalScale(4),
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  skillItem: {
    backgroundColor: '#f0f8ff',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: scale(16),
    marginBottom: verticalScale(8),
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  skillName: {
    fontSize: moderateScale(12),
    fontWeight: '600',
    color: Colors.PRIMARY,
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
  resumeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: scale(12),
    backgroundColor: '#f0f8ff',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
  },
  resumeButtonText: {
    marginLeft: scale(8),
    fontSize: moderateScale(14),
    color: Colors.PRIMARY,
    fontWeight: '600',
  },
  bottomPadding: {
    height: verticalScale(40),
  },
});

export default ApplicationDetailsModal;
