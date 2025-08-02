import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../../assets/Colors';
import { scale, verticalScale, moderateScale } from '../../utils/scaling';

const JobEditForm = ({ visible, onClose, onSubmit, job, loading = false }) => {
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    salary_min: '',
    salary_max: '',
    experience_in_years: '',
    no_of_openings: '',
    work_mode: 'office',
    job_highlights: '',
    min_experience: '',
    max_experience: '',
    call: true,
    whatsapp: true,
    salary_incentive: '',
    earning_potential: '',
    work_days_desc: '',
    work_hours_desc: '',
    category: '',
    sub_category_name: '',
  });

  const [errors, setErrors] = useState({});

  // Initialize form with job data when job changes
  useEffect(() => {
    if (job) {
      setFormData({
        title: job.title || '',
        description: job.description || '',
        salary_min: job.salary_min?.toString() || '',
        salary_max: job.salary_max?.toString() || '',
        experience_in_years: job.experience_in_years || '',
        no_of_openings: job.no_of_openings?.toString() || '',
        work_mode: job.work_mode || 'office',
        job_highlights: job.job_highlights || '',
        min_experience: job.min_experience?.toString() || '',
        max_experience: job.max_experience?.toString() || '',
        call: job.call !== undefined ? job.call : true,
        whatsapp: job.whatsapp !== undefined ? job.whatsapp : true,
        salary_incentive: job.salary_incentive?.toString() || '',
        earning_potential: job.earning_potential?.toString() || '',
        work_days_desc: job.work_days_desc || '',
        work_hours_desc: job.work_hours_desc || '',
        category: job.category || '',
        sub_category_name: job.sub_category_name || '',
      });
    }
  }, [job]);

  // Update form data
  const updateFormData = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: null
      }));
    }
  };

  // Validate form
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Job description is required';
    }

    if (!formData.salary_min || formData.salary_min <= 0) {
      newErrors.salary_min = 'Minimum salary is required';
    }

    if (!formData.salary_max || formData.salary_max <= 0) {
      newErrors.salary_max = 'Maximum salary is required';
    }

    if (parseInt(formData.salary_min) >= parseInt(formData.salary_max)) {
      newErrors.salary_max = 'Maximum salary must be greater than minimum salary';
    }

    if (!formData.no_of_openings || formData.no_of_openings <= 0) {
      newErrors.no_of_openings = 'Number of openings is required';
    }

    if (!formData.experience_in_years.trim()) {
      newErrors.experience_in_years = 'Experience range is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    try {
      // Convert string numbers to integers where needed
      const submitData = {
        ...formData,
        salary_min: parseInt(formData.salary_min),
        salary_max: parseInt(formData.salary_max),
        no_of_openings: parseInt(formData.no_of_openings),
        min_experience: parseInt(formData.min_experience) || 0,
        max_experience: parseInt(formData.max_experience) || 0,
        salary_incentive: parseInt(formData.salary_incentive) || 0,
        earning_potential: parseInt(formData.earning_potential) || 0,
      };

      await onSubmit(job.id, submitData);
    } catch (error) {
      console.error('Error updating job:', error);
      Alert.alert('Error', error.message || 'Failed to update job post. Please try again.');
    }
  };

  const handleClose = () => {
    setErrors({});
    onClose();
  };

  if (!job) return null;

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
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Edit Job</Text>
            <TouchableOpacity 
              onPress={handleSubmit}
              disabled={loading}
              style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.submitButtonText}>Update</Text>
              )}
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.form} showsVerticalScrollIndicator={false}>
            {/* Basic Information */}
            <Text style={styles.sectionTitle}>Basic Information</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Job Title *</Text>
              <TextInput
                style={[styles.input, errors.title && styles.inputError]}
                placeholder="e.g. Senior Software Engineer"
                value={formData.title}
                onChangeText={(value) => updateFormData('title', value)}
              />
              {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Job Description *</Text>
              <TextInput
                style={[styles.textArea, errors.description && styles.inputError]}
                placeholder="Describe the job responsibilities, requirements, and benefits..."
                value={formData.description}
                onChangeText={(value) => updateFormData('description', value)}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
              {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Category</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. electrical, construction, IT"
                value={formData.category}
                onChangeText={(value) => updateFormData('category', value)}
              />
            </View>

            {/* Experience & Requirements */}
            <Text style={styles.sectionTitle}>Experience & Requirements</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Experience Range *</Text>
              <TextInput
                style={[styles.input, errors.experience_in_years && styles.inputError]}
                placeholder="e.g. 2-5 years"
                value={formData.experience_in_years}
                onChangeText={(value) => updateFormData('experience_in_years', value)}
              />
              {errors.experience_in_years && <Text style={styles.errorText}>{errors.experience_in_years}</Text>}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Min Experience (Years)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={formData.min_experience}
                  onChangeText={(value) => updateFormData('min_experience', value)}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Max Experience (Years)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="10"
                  value={formData.max_experience}
                  onChangeText={(value) => updateFormData('max_experience', value)}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Salary Information */}
            <Text style={styles.sectionTitle}>Salary Information</Text>
            
            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Min Salary (₹) *</Text>
                <TextInput
                  style={[styles.input, errors.salary_min && styles.inputError]}
                  placeholder="25000"
                  value={formData.salary_min}
                  onChangeText={(value) => updateFormData('salary_min', value)}
                  keyboardType="numeric"
                />
                {errors.salary_min && <Text style={styles.errorText}>{errors.salary_min}</Text>}
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Max Salary (₹) *</Text>
                <TextInput
                  style={[styles.input, errors.salary_max && styles.inputError]}
                  placeholder="40000"
                  value={formData.salary_max}
                  onChangeText={(value) => updateFormData('salary_max', value)}
                  keyboardType="numeric"
                />
                {errors.salary_max && <Text style={styles.errorText}>{errors.salary_max}</Text>}
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Number of Openings *</Text>
              <TextInput
                style={[styles.input, errors.no_of_openings && styles.inputError]}
                placeholder="1"
                value={formData.no_of_openings}
                onChangeText={(value) => updateFormData('no_of_openings', value)}
                keyboardType="numeric"
              />
              {errors.no_of_openings && <Text style={styles.errorText}>{errors.no_of_openings}</Text>}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Incentive (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="5000"
                  value={formData.salary_incentive}
                  onChangeText={(value) => updateFormData('salary_incentive', value)}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Earning Potential (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="50000"
                  value={formData.earning_potential}
                  onChangeText={(value) => updateFormData('earning_potential', value)}
                  keyboardType="numeric"
                />
              </View>
            </View>

            {/* Additional Details */}
            <Text style={styles.sectionTitle}>Additional Details</Text>
            
            <View style={styles.inputContainer}>
              <Text style={styles.label}>Job Highlights</Text>
              <TextInput
                style={styles.input}
                placeholder="Competitive salary, safety training provided, growth opportunities"
                value={formData.job_highlights}
                onChangeText={(value) => updateFormData('job_highlights', value)}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Work Days</Text>
              <TextInput
                style={styles.input}
                placeholder="Monday to Saturday"
                value={formData.work_days_desc}
                onChangeText={(value) => updateFormData('work_days_desc', value)}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Work Hours</Text>
              <TextInput
                style={styles.input}
                placeholder="8 AM to 5 PM"
                value={formData.work_hours_desc}
                onChangeText={(value) => updateFormData('work_hours_desc', value)}
              />
            </View>

            <View style={styles.bottomPadding} />
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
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
  submitButton: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(8),
    borderRadius: scale(8),
  },
  submitButtonDisabled: {
    backgroundColor: '#ccc',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: moderateScale(14),
    fontWeight: '600',
  },
  form: {
    flex: 1,
    paddingHorizontal: scale(16),
  },
  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginTop: verticalScale(20),
    marginBottom: verticalScale(12),
  },
  inputContainer: {
    marginBottom: verticalScale(16),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#333',
    marginBottom: verticalScale(6),
  },
  input: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(14),
    color: '#333',
    backgroundColor: '#F8F9FA',
  },
  inputError: {
    borderColor: '#DC3545',
  },
  textArea: {
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    fontSize: moderateScale(14),
    color: '#333',
    backgroundColor: '#F8F9FA',
    minHeight: verticalScale(120),
  },
  errorText: {
    color: '#DC3545',
    fontSize: moderateScale(12),
    marginTop: verticalScale(4),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%',
  },
  bottomPadding: {
    height: verticalScale(40),
  },
});

export default JobEditForm;
