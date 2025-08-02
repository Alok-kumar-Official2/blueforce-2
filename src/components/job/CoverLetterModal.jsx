import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Modal,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const CoverLetterModal = ({ visible, onClose, onSubmit, job, loading = false }) => {
  const [coverLetter, setCoverLetter] = useState('');

  // Generate default cover letter based on job data
  const generateDefaultCoverLetter = (jobData) => {
    const jobTitle = jobData?.title || 'position';
    const companyName = jobData?.company?.name || jobData?.organisation?.name || jobData?.company_name || 'your company';

    return `Dear Hiring Manager,

I am very interested in the ${jobTitle} role at ${companyName}. I believe my skills and experience make me a perfect fit for your team.

I would love to discuss how I can contribute to your organization and help achieve your goals.

Best regards`;
  };

  // Update cover letter when modal opens or job changes
  useEffect(() => {
    if (visible && job) {
      const defaultText = generateDefaultCoverLetter(job);
      setCoverLetter(defaultText);
    }
  }, [visible, job]);

  const handleSubmit = () => {
    const finalCoverLetter = coverLetter.trim();
    if (!finalCoverLetter) {
      Alert.alert('Cover Letter Required', 'Please write a cover letter before submitting your application.');
      return;
    }
    onSubmit(finalCoverLetter);
  };

  const handleClose = () => {
    setCoverLetter('');
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
              <MaterialIcons name="close" size={24} color="#666" />
            </TouchableOpacity>
            <Text style={styles.title}>Cover Letter</Text>
            <View style={styles.placeholder} />
          </View>

          {/* Job Info */}
          <View style={styles.jobInfo}>
            <Text style={styles.jobTitle} numberOfLines={2}>
              {job?.title}
            </Text>
            <Text style={styles.companyName} numberOfLines={1}>
              {job?.company?.name || job?.organisation?.name}
            </Text>
          </View>

          {/* Cover Letter Input */}
          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>
              Write a cover letter to introduce yourself to the employer
            </Text>
            <TextInput
              style={styles.textInput}
              multiline
              numberOfLines={12}
              placeholder="Write your cover letter here..."
              placeholderTextColor="#9CA3AF"
              value={coverLetter}
              onChangeText={setCoverLetter}
              textAlignVertical="top"
            />
            
            <View style={styles.tips}>
              <Text style={styles.tipsTitle}>💡 Tips for a great cover letter:</Text>
              <Text style={styles.tipText}>• Mention specific skills relevant to the job</Text>
              <Text style={styles.tipText}>• Show enthusiasm for the role and company</Text>
              <Text style={styles.tipText}>• Keep it concise and professional</Text>
              <Text style={styles.tipText}>• Highlight your relevant experience</Text>
            </View>
          </ScrollView>

          {/* Action Buttons */}
          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={handleClose}
              disabled={loading}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={styles.submitButtonText}>Applying...</Text>
                </View>
              ) : (
                <Text style={styles.submitButtonText}>Submit Application</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  placeholder: {
    width: 32,
  },
  jobInfo: {
    padding: 16,
    backgroundColor: '#F9FAFB',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  companyName: {
    fontSize: 14,
    color: '#6B7280',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 12,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1F2937',
    minHeight: 200,
    marginBottom: 16,
  },
  tips: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 8,
  },
  tipText: {
    fontSize: 12,
    color: '#1E40AF',
    marginBottom: 4,
  },
  footer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  submitButton: {
    flex: 2,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#3B82F6',
    alignItems: 'center',
  },
  submitButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
};

export default CoverLetterModal;
