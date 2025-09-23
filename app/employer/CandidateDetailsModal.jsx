import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  Linking,
  Image,
} from 'react-native';
import { MaterialIcons, Ionicons } from '@expo/vector-icons';
import { getJobseekerProfile } from '../../src/services/api/employerJobseekerApi';

const CandidateDetailsModal = ({ visible, onClose, candidateId }) => {
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (visible && candidateId) {
      fetchCandidateDetails();
    }
  }, [visible, candidateId]);

  const fetchCandidateDetails = async () => {
    try {
      setLoading(true);
      setError(null);
      console.log('🔍 Fetching candidate details for ID:', candidateId);
      
      const response = await getJobseekerProfile(candidateId);
      
      if (response.success) {
        setCandidate(response.data);
        console.log('✅ Candidate details loaded successfully');
      } else {
        setError(response.error || 'Failed to load candidate details');
      }
    } catch (err) {
      console.error('❌ Error fetching candidate details:', err);
      setError('Failed to load candidate details. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDocument = async (url, type) => {
    if (!url) {
      Alert.alert('Document Not Available', `${type} is not available for this candidate.`);
      return;
    }

    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert('Error', `Cannot open ${type.toLowerCase()}`);
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', `Failed to open ${type.toLowerCase()}`);
    }
  };

  const formatSalary = (amount) => {
    if (!amount) return 'Not specified';
    return `₹${amount.toLocaleString()}/month`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Present';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short'
    });
  };

  const renderHeader = () => {
    if (!candidate) return null;
    
    const { basic_info, profile, location, job_status } = candidate;
    
    return (
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View style={styles.profileSection}>
            {profile.profile_photo_url ? (
              <Image 
                source={{ uri: profile.profile_photo_url }} 
                style={styles.profilePhoto}
              />
            ) : (
              <View style={styles.profilePhotoPlaceholder}>
                <MaterialIcons name="person" size={40} color="#666" />
              </View>
            )}
            <View style={styles.basicInfo}>
              <Text style={styles.name}>{basic_info.name}</Text>
              <Text style={styles.headline}>{profile.headline}</Text>
              <View style={styles.locationRow}>
                <MaterialIcons name="location-on" size={16} color="#666" />
                <Text style={styles.location}>
                  {location?.city}, {location?.state}
                </Text>
              </View>
            </View>
          </View>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <MaterialIcons name="close" size={24} color="#333" />
          </TouchableOpacity>
        </View>
        
        <View style={styles.statusRow}>
          <View style={[styles.statusBadge, job_status?.open_to_work ? styles.availableBadge : styles.unavailableBadge]}>
            <Text style={[styles.statusText, job_status?.open_to_work ? styles.availableText : styles.unavailableText]}>
              {job_status?.open_to_work ? 'Available' : 'Not Available'}
            </Text>
          </View>
          <Text style={styles.experience}>
            {profile.years_of_experience} years experience
          </Text>
        </View>
      </View>
    );
  };

  const renderContactInfo = () => {
    if (!candidate) return null;
    
    const { basic_info } = candidate;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.contactRow}>
          <MaterialIcons name="email" size={20} color="#007AFF" />
          <Text style={styles.contactText}>{basic_info.email}</Text>
          {basic_info.is_email_verified && (
            <MaterialIcons name="verified" size={16} color="#4CAF50" />
          )}
        </View>
        <View style={styles.contactRow}>
          <MaterialIcons name="phone" size={20} color="#007AFF" />
          <Text style={styles.contactText}>{basic_info.phone}</Text>
          {basic_info.is_phone_verified && (
            <MaterialIcons name="verified" size={16} color="#4CAF50" />
          )}
        </View>
      </View>
    );
  };

  const renderJobPreferences = () => {
    if (!candidate) return null;
    
    const { job_status, preferences } = candidate;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Job Preferences</Text>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Notice Period:</Text>
          <Text style={styles.preferenceValue}>{job_status?.notice_period || 'Not specified'}</Text>
        </View>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Current Salary:</Text>
          <Text style={styles.preferenceValue}>{formatSalary(job_status?.current_monthly_salary)}</Text>
        </View>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Expected Salary:</Text>
          <Text style={styles.preferenceValue}>{formatSalary(job_status?.max_expected_salary)}</Text>
        </View>
        <View style={styles.preferenceRow}>
          <Text style={styles.preferenceLabel}>Work Mode:</Text>
          <Text style={styles.preferenceValue}>
            {preferences?.preferred_work_modes?.join(', ') || 'Not specified'}
          </Text>
        </View>
      </View>
    );
  };

  const renderSkills = () => {
    if (!candidate?.skills?.profile_skills?.length) return null;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Skills</Text>
        <View style={styles.skillsContainer}>
          {candidate.skills.profile_skills.map((skill, index) => (
            <View key={index} style={styles.skillTag}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
        </View>
      </View>
    );
  };

  const renderExperience = () => {
    if (!candidate?.experience?.length) return null;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Experience</Text>
        {candidate.experience.slice(0, 2).map((exp, index) => (
          <View key={exp.id || index} style={styles.experienceItem}>
            <Text style={styles.jobTitle}>{exp.job_title}</Text>
            <Text style={styles.companyName}>{exp.company_name}</Text>
            <Text style={styles.duration}>
              {formatDate(exp.start_date)} - {exp.is_current ? 'Present' : formatDate(exp.end_date)}
            </Text>
            {exp.description && (
              <Text style={styles.description} numberOfLines={2}>
                {exp.description}
              </Text>
            )}
          </View>
        ))}
        {candidate.experience.length > 2 && (
          <Text style={styles.moreText}>+{candidate.experience.length - 2} more experiences</Text>
        )}
      </View>
    );
  };

  const renderEducation = () => {
    if (!candidate?.education?.length) return null;
    
    const latestEducation = candidate.education[0];
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Education</Text>
        <View style={styles.educationItem}>
          <Text style={styles.degree}>{latestEducation.degree}</Text>
          <Text style={styles.institution}>{latestEducation.institution}</Text>
          <Text style={styles.field}>{latestEducation.field_of_study}</Text>
          <Text style={styles.year}>
            {latestEducation.start_year} - {latestEducation.end_year || 'Present'}
          </Text>
        </View>
        {candidate.education.length > 1 && (
          <Text style={styles.moreText}>+{candidate.education.length - 1} more qualifications</Text>
        )}
      </View>
    );
  };

  const renderDocuments = () => {
    if (!candidate?.documents) return null;
    
    const { documents } = candidate;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Documents</Text>
        <View style={styles.documentsRow}>
          {documents.resume_url && (
            <TouchableOpacity 
              style={styles.documentButton}
              onPress={() => handleOpenDocument(documents.resume_url, 'Resume')}
            >
              <MaterialIcons name="description" size={20} color="#007AFF" />
              <Text style={styles.documentText}>Resume</Text>
            </TouchableOpacity>
          )}
          {documents.certificate_url && (
            <TouchableOpacity 
              style={styles.documentButton}
              onPress={() => handleOpenDocument(documents.certificate_url, 'Certificate')}
            >
              <MaterialIcons name="school" size={20} color="#007AFF" />
              <Text style={styles.documentText}>Certificate</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.loadingText}>Loading candidate details...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <MaterialIcons name="error-outline" size={48} color="#FF3B30" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={fetchCandidateDetails}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : candidate ? (
          <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
            {renderHeader()}
            {renderContactInfo()}
            {renderJobPreferences()}
            {renderSkills()}
            {renderExperience()}
            {renderEducation()}
            {renderDocuments()}
            <View style={styles.bottomSpacing} />
          </ScrollView>
        ) : null}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    marginTop: 16,
    fontSize: 16,
    color: '#FF3B30',
    textAlign: 'center',
  },
  retryButton: {
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: '#007AFF',
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e1e5e9',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  profileSection: {
    flexDirection: 'row',
    flex: 1,
  },
  profilePhoto: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  profilePhotoPlaceholder: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  basicInfo: {
    flex: 1,
  },
  name: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  headline: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 14,
    color: '#666',
    marginLeft: 4,
  },
  closeButton: {
    padding: 8,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  availableBadge: {
    backgroundColor: '#e8f5e8',
  },
  unavailableBadge: {
    backgroundColor: '#ffeaea',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  availableText: {
    color: '#4CAF50',
  },
  unavailableText: {
    color: '#FF3B30',
  },
  experience: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  section: {
    backgroundColor: 'white',
    marginTop: 12,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  contactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
    flex: 1,
  },
  preferenceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  preferenceLabel: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  preferenceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
    flex: 1,
    textAlign: 'right',
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  skillTag: {
    backgroundColor: '#f0f8ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  skillText: {
    fontSize: 12,
    color: '#007AFF',
    fontWeight: '500',
  },
  experienceItem: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  duration: {
    fontSize: 12,
    color: '#666',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  educationItem: {
    marginBottom: 12,
  },
  degree: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  institution: {
    fontSize: 14,
    color: '#007AFF',
    marginBottom: 4,
  },
  field: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  year: {
    fontSize: 12,
    color: '#666',
  },
  moreText: {
    fontSize: 12,
    color: '#007AFF',
    fontStyle: 'italic',
    marginTop: 8,
  },
  documentsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  documentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f0f8ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  documentText: {
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: 8,
  },
  bottomSpacing: {
    height: 20,
  },
});

export default CandidateDetailsModal;
