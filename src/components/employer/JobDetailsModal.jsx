import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../assets/Colors';
import { scale, verticalScale, moderateScale } from '../../utils/scaling';

const { width } = Dimensions.get('window');

const JobDetailsModal = ({ visible, onClose, job, onEdit, onDelete }) => {
  if (!job) return null;

  const formatSalary = (min, max, currency = 'INR') => {
    const symbol = currency === 'INR' ? '₹' : '$';
    return `${symbol}${min?.toLocaleString()} - ${symbol}${max?.toLocaleString()}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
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
      { backgroundColor: status === 'Active' ? '#4CAF50' : '#FF9800' }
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
            <StatusBadge status={job.status} />
          </View>

          {/* Basic Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <DetailRow 
              icon="briefcase-outline" 
              label="Employment Type" 
              value={job.employment_type_code_fk || job.type} 
            />
            
            <DetailRow 
              icon="location-outline" 
              label="Work Mode" 
              value={job.work_mode} 
            />
            
            <DetailRow 
              icon="time-outline" 
              label="Work Shift" 
              value={job.work_shift} 
            />
            
            <DetailRow 
              icon="people-outline" 
              label="Number of Openings" 
              value={job.no_of_openings} 
            />
            
            <DetailRow 
              icon="person-outline" 
              label="Gender Preference" 
              value={job.gender} 
            />
          </View>

          {/* Experience Requirements */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Experience Requirements</Text>
            
            <DetailRow 
              icon="school-outline" 
              label="Experience Range" 
              value={job.experience_in_years} 
            />
            
            <DetailRow 
              icon="trending-up-outline" 
              label="Experience Level" 
              value={job.experience_level} 
            />
            
            <DetailRow 
              icon="star-outline" 
              label="Minimum Experience" 
              value={job.min_experience ? `${job.min_experience} years` : 'Not specified'} 
            />
            
            <DetailRow 
              icon="star-outline" 
              label="Maximum Experience" 
              value={job.max_experience ? `${job.max_experience} years` : 'Not specified'} 
            />
          </View>

          {/* Salary Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salary Information</Text>
            
            <DetailRow 
              icon="cash-outline" 
              label="Salary Range" 
              value={formatSalary(job.salary_min, job.salary_max, job.currency_code_fk)} 
              color={Colors.PRIMARY}
            />
            
            {job.salary_detail && (
              <DetailRow 
                icon="document-text-outline" 
                label="Salary Details" 
                value={job.salary_detail} 
              />
            )}
            
            {job.salary_incentive && (
              <DetailRow 
                icon="gift-outline" 
                label="Incentive" 
                value={`₹${job.salary_incentive?.toLocaleString()}`} 
              />
            )}
            
            {job.earning_potential && (
              <DetailRow 
                icon="trending-up-outline" 
                label="Earning Potential" 
                value={`₹${job.earning_potential?.toLocaleString()}`} 
              />
            )}
          </View>

          {/* Work Schedule */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Work Schedule</Text>
            
            <DetailRow 
              icon="calendar-outline" 
              label="Work Days" 
              value={job.work_days_desc} 
            />
            
            <DetailRow 
              icon="time-outline" 
              label="Work Hours" 
              value={job.work_hours_desc} 
            />
          </View>

          {/* Job Category */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Category</Text>
            
            <DetailRow 
              icon="layers-outline" 
              label="Category" 
              value={job.category} 
            />
            
            {job.sub_category_name && (
              <DetailRow 
                icon="list-outline" 
                label="Sub Category" 
                value={job.sub_category_name} 
              />
            )}
          </View>

          {/* Job Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Job Description</Text>
            <Text style={styles.description}>{job.description}</Text>
          </View>

          {/* Job Highlights */}
          {job.job_highlights && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Job Highlights</Text>
              <Text style={styles.highlights}>{job.job_highlights}</Text>
            </View>
          )}

          {/* Contact Preferences */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Preferences</Text>
            
            <View style={styles.contactRow}>
              <View style={styles.contactItem}>
                <Ionicons 
                  name="call" 
                  size={16} 
                  color={job.call ? Colors.PRIMARY : '#ccc'} 
                />
                <Text style={[
                  styles.contactText, 
                  { color: job.call ? Colors.PRIMARY : '#ccc' }
                ]}>
                  Phone Calls
                </Text>
              </View>
              
              <View style={styles.contactItem}>
                <Ionicons 
                  name="logo-whatsapp" 
                  size={16} 
                  color={job.whatsapp ? '#25D366' : '#ccc'} 
                />
                <Text style={[
                  styles.contactText, 
                  { color: job.whatsapp ? '#25D366' : '#ccc' }
                ]}>
                  WhatsApp
                </Text>
              </View>
            </View>
          </View>

          {/* Dates */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Important Dates</Text>
            
            <DetailRow 
              icon="calendar-outline" 
              label="Start Date" 
              value={formatDate(job.start_date)} 
            />
            
            <DetailRow 
              icon="calendar-outline" 
              label="End Date" 
              value={formatDate(job.end_date)} 
            />
            
            <DetailRow 
              icon="time-outline" 
              label="Expires At" 
              value={formatDate(job.expires_at)} 
            />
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
