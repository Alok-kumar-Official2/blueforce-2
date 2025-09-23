import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { updateApplicationStatus } from '../../services/api/employerApplicationApi';
import BlueForceButton from '../common/BlueForceButton';

const ApplicationStatusUpdateModal = ({
  visible,
  onClose,
  application,
  onStatusUpdated,
}) => {
  const [selectedStatus, setSelectedStatus] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  // Status options with display names and descriptions
  const statusOptions = [
    {
      key: 'reviewed',
      label: 'Reviewed',
      description: 'Application has been reviewed',
      icon: 'eye-outline',
      color: '#FF9500',
    },
    {
      key: 'shortlisted',
      label: 'Shortlisted',
      description: 'Candidate shortlisted for next round',
      icon: 'checkmark-circle-outline',
      color: '#34C759',
    },
    {
      key: 'interviewed',
      label: 'Interview Scheduled',
      description: 'Interview has been scheduled',
      icon: 'calendar-outline',
      color: '#5856D6',
    },
    {
      key: 'hired',
      label: 'Hired',
      description: 'Candidate has been hired',
      icon: 'trophy-outline',
      color: '#30D158',
    },
    {
      key: 'rejected',
      label: 'Rejected',
      description: 'Application rejected',
      icon: 'close-circle-outline',
      color: '#FF3B30',
    },
  ];

  const handleStatusUpdate = async () => {
    if (!selectedStatus) {
      Alert.alert('Error', 'Please select a status');
      return;
    }

    try {
      setLoading(true);
      
      await updateApplicationStatus(application.id, selectedStatus, notes);
      
      Alert.alert(
        'Success',
        'Application status updated successfully',
        [
          {
            text: 'OK',
            onPress: () => {
              onStatusUpdated();
              handleClose();
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error updating status:', error);
      Alert.alert('Error', error.message || 'Failed to update application status');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSelectedStatus('');
    setNotes('');
    onClose();
  };

  const renderStatusOption = (option) => {
    const isSelected = selectedStatus === option.key;
    
    return (
      <TouchableOpacity
        key={option.key}
        style={[
          styles.statusOption,
          isSelected && { ...styles.statusOptionSelected, borderColor: option.color }
        ]}
        onPress={() => setSelectedStatus(option.key)}
        activeOpacity={0.7}
      >
        <View style={styles.statusOptionContent}>
          <View style={[styles.statusIcon, { backgroundColor: option.color + '20' }]}>
            <Ionicons name={option.icon} size={24} color={option.color} />
          </View>
          
          <View style={styles.statusInfo}>
            <Text style={[styles.statusLabel, isSelected && styles.statusLabelSelected]}>
              {option.label}
            </Text>
            <Text style={styles.statusDescription}>
              {option.description}
            </Text>
          </View>
          
          {isSelected && (
            <View style={styles.selectedIndicator}>
              <Ionicons name="checkmark-circle" size={24} color={option.color} />
            </View>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  if (!application) return null;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.closeButton} onPress={handleClose}>
            <Ionicons name="close" size={24} color="#000000" />
          </TouchableOpacity>
          
          <Text style={styles.headerTitle}>Update Status</Text>
          
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Application Info */}
          <View style={styles.applicationInfo}>
            <Text style={styles.applicantName}>
              {application.applicant?.name || 'Unknown Applicant'}
            </Text>
            <Text style={styles.jobTitle}>
              {application.job?.title || 'Unknown Position'}
            </Text>
            <Text style={styles.currentStatus}>
              Current Status: <Text style={styles.statusBadge}>{application.status}</Text>
            </Text>
          </View>

          {/* Status Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select New Status</Text>
            <View style={styles.statusOptions}>
              {statusOptions.map(renderStatusOption)}
            </View>
          </View>

          {/* Notes Section */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notes (Optional)</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="Add notes about this status change..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </ScrollView>

        {/* Footer */}
        <View style={styles.footer}>
          <BlueForceButton
            title={loading ? 'Updating...' : 'Update Status'}
            onPress={handleStatusUpdate}
            loading={loading}
            disabled={!selectedStatus || loading}
          />
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5E5',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    fontWeight: '600',
    color: '#000000',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  applicationInfo: {
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  applicantName: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  jobTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: 8,
  },
  currentStatus: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  statusBadge: {
    fontFamily: 'Poppins-Medium',
    fontWeight: '500',
    color: '#007AFF',
    textTransform: 'capitalize',
  },
  section: {
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    fontWeight: '600',
    color: '#000000',
    marginBottom: 16,
  },
  statusOptions: {
    gap: 12,
  },
  statusOption: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
  },
  statusOptionSelected: {
    borderWidth: 2,
    backgroundColor: '#F8F9FF',
  },
  statusOptionContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  statusIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  statusInfo: {
    flex: 1,
  },
  statusLabel: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    fontWeight: '500',
    color: '#000000',
    marginBottom: 2,
  },
  statusLabelSelected: {
    color: '#007AFF',
  },
  statusDescription: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  selectedIndicator: {
    marginLeft: 12,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E5E5E5',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#000000',
    backgroundColor: '#FFFFFF',
    minHeight: 100,
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
});

export default ApplicationStatusUpdateModal;
