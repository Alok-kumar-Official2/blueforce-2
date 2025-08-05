import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import { useReferenceData } from '../../hooks/useReferenceData';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';
import CustomDateTimePicker from '../common/DateTimePicker';
import DropdownPicker from '../common/DropdownPicker';

const JobEditForm = ({ visible, onClose, onSubmit, job, loading = false }) => {
  // Load reference data
  const { referenceData, loading: refDataLoading } = useReferenceData();
  // Form state - Complete form data matching JobPostForm
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    employment_type_code_fk: 'full-time',
    location_id_fk: 1,
    currency_code_fk: 'INR',
    start_date: '',
    end_date: '',
    expires_at: '',
    work_mode: 'office',
    work_shift: 'day',
    experience_in_years: '',
    experience_level: 'mid-level',
    no_of_openings: '',
    gender: 'any',
    work_days_desc: '',
    work_hours_desc: '',
    job_highlights: '',
    job_application_mode: 'online',
    is_part_time: false,
    is_flexible_job: false,
    is_incentives_involved: false,
    location_type: 'onsite',
    category: '',
    sub_category_name: '',
    english: 'basic',
    type: 'skilled',
    department_id: 1,
    education_id: 1,
    min_experience: '',
    max_experience: '',
    deposit: 0,
    call: true,
    whatsapp: true,
    salary_min: '',
    salary_max: '',
    salary_type: 1,
    salary_detail: '',
    salary_incentive: '',
    earning_potential: '',
  });

  const [errors, setErrors] = useState({});

  // Initialize form with job data when job changes
  useEffect(() => {
    if (job) {

      setFormData({
        // Basic Information
        title: job.title || '',
        description: job.description || '',

        // Employment and Location (handle nested objects)
        employment_type_code_fk: job.employment_type?.code || 'full-time',
        location_id_fk: job.location?.id || 1,
        currency_code_fk: job.salary?.currency || 'INR',

        // Dates (format dates properly)
        start_date: job.start_date || '',
        end_date: job.end_date || '',
        expires_at: job.expires_at || '',

        // Job Details (from job_details object)
        work_mode: job.job_details?.work_mode || 'office',
        work_shift: job.job_details?.work_shift || 'day',
        experience_in_years: job.job_details?.experience_required || '',
        experience_level: job.job_details?.experience_level || 'mid-level',
        no_of_openings: job.job_details?.openings?.toString() || '',
        gender: job.job_details?.gender_preference || 'any',
        work_days_desc: job.job_details?.work_days || '',
        work_hours_desc: job.job_details?.work_hours || '',
        job_highlights: job.job_details?.job_highlights || '',
        job_application_mode: job.job_details?.application_mode || 'online',

        // Job Features (from job_details boolean flags)
        is_part_time: job.job_details?.is_part_time || false,
        is_flexible_job: job.job_details?.is_flexible || false,
        is_incentives_involved: job.job_details?.has_incentives || false,

        // Location and Job Type (from job_details)
        location_type: job.job_details?.location_type || 'onsite',
        category: job.job_details?.category || '',
        sub_category_name: job.job_details?.sub_category || '',
        english: job.job_details?.english_requirement || 'basic',
        type: job.job_details?.type || 'skilled',

        // Department and Education (handle null values properly)
        department_id: job.department?.id || null,
        education_id: job.education_requirement?.id || null,

        // Experience Requirements (from requirements object)
        min_experience: job.requirements?.min_experience?.toString() || '',
        max_experience: job.requirements?.max_experience?.toString() || '',
        deposit: job.requirements?.deposit_required || 0,

        // Contact Preferences (from contact_preferences object)
        call: job.contact_preferences?.call_allowed !== undefined ? job.contact_preferences.call_allowed : true,
        whatsapp: job.contact_preferences?.whatsapp_allowed !== undefined ? job.contact_preferences.whatsapp_allowed : true,

        // Salary Information (from salary object)
        salary_min: job.salary?.min?.toString() || '',
        salary_max: job.salary?.max?.toString() || '',
        salary_type: job.salary?.type || 1,
        salary_detail: job.salary?.detail || '',
        salary_incentive: job.salary?.incentive?.toString() || '',
        earning_potential: job.salary?.earning_potential?.toString() || '',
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

    if (!formData.category.trim()) {
      newErrors.category = 'Job category is required';
    }

    // Department and Education are optional since API can return null
    // if (!formData.department_id || formData.department_id <= 0) {
    //   newErrors.department_id = 'Department is required';
    // }

    // if (!formData.education_id || formData.education_id <= 0) {
    //   newErrors.education_id = 'Education level is required';
    // }

    if (!formData.location_id_fk || formData.location_id_fk <= 0) {
      newErrors.location_id_fk = 'Location is required';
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
              <DropdownPicker
                label="Category"
                placeholder="Select Industry Category"
                options={referenceData.industries}
                value={formData.category}
                onSelect={(value) => updateFormData('category', value)}
                error={errors.category}
                required={true}
                searchable={true}
                displayKey="label"
                valueKey="code"
                disabled={refDataLoading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Sub Category</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. commercial-electrical, residential-electrical"
                value={formData.sub_category_name}
                onChangeText={(value) => updateFormData('sub_category_name', value)}
              />
            </View>

            {/* Department & Education Requirements */}
            <Text style={styles.sectionTitle}>Requirements</Text>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <DropdownPicker
                  label="Department"
                  placeholder="Select Department"
                  options={referenceData.departments}
                  value={formData.department_id}
                  onSelect={(value) => updateFormData('department_id', value)}
                  error={errors.department_id}
                  required={false}
                  searchable={true}
                  displayKey="name"
                  valueKey="id"
                  disabled={refDataLoading}
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <DropdownPicker
                  label="Education Level"
                  placeholder="Select Education Level"
                  options={referenceData.educationalQualifications}
                  value={formData.education_id}
                  onSelect={(value) => updateFormData('education_id', value)}
                  error={errors.education_id}
                  required={false}
                  searchable={true}
                  displayKey="name"
                  valueKey="id"
                  disabled={refDataLoading}
                />
              </View>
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

            {/* Job Timeline */}
            <Text style={styles.sectionTitle}>Job Timeline</Text>

            <CustomDateTimePicker
              label="Start Date"
              value={formData.start_date ? new Date(formData.start_date) : null}
              onChange={(date) => {
                try {
                  updateFormData('start_date', date.toISOString().split('T')[0]);
                } catch (error) {
                  // Handle date error silently
                }
              }}
              mode="date"
              placeholder="Select start date"
              format="YYYY-MM-DD"
            />

            <CustomDateTimePicker
              label="End Date"
              value={formData.end_date ? new Date(formData.end_date) : null}
              onChange={(date) => {
                try {
                  updateFormData('end_date', date.toISOString().split('T')[0]);
                } catch (error) {
                  // Handle date error silently
                }
              }}
              mode="date"
              placeholder="Select end date"
              format="YYYY-MM-DD"
              minimumDate={formData.start_date ? new Date(formData.start_date) : new Date()}
            />

            <CustomDateTimePicker
              label="Job Expires At (Date)"
              value={formData.expires_at ? new Date(formData.expires_at) : null}
              onChange={(date) => {
                if (date) {
                  // Set to end of day (23:59:59) for the selected date
                  const endOfDay = new Date(date);
                  endOfDay.setHours(23, 59, 59, 999);
                  const isoString = endOfDay.toISOString();
                  updateFormData('expires_at', isoString);
                }
              }}
              mode="date"
              placeholder="Select expiration date"
              format="YYYY-MM-DD"
            />

            {/* Work Preferences */}
            <Text style={styles.sectionTitle}>Work Preferences</Text>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <DropdownPicker
                  label="Work Mode"
                  placeholder="Select Work Mode"
                  options={referenceData.workModes}
                  value={formData.work_mode}
                  onSelect={(value) => updateFormData('work_mode', value)}
                  searchable={false}
                  displayKey="label"
                  valueKey="code"
                  disabled={refDataLoading}
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <DropdownPicker
                  label="Work Shift"
                  placeholder="Select Work Shift"
                  options={referenceData.workShifts}
                  value={formData.work_shift}
                  onSelect={(value) => updateFormData('work_shift', value)}
                  searchable={false}
                  displayKey="label"
                  valueKey="code"
                  disabled={refDataLoading}
                />
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Experience Level</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.experience_level === 'entry-level' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('experience_level', 'entry-level')}
                  >
                    <Text style={[styles.pickerText, formData.experience_level === 'entry-level' && styles.pickerTextActive]}>Entry</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.experience_level === 'mid-level' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('experience_level', 'mid-level')}
                  >
                    <Text style={[styles.pickerText, formData.experience_level === 'mid-level' && styles.pickerTextActive]}>Mid</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.experience_level === 'senior-level' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('experience_level', 'senior-level')}
                  >
                    <Text style={[styles.pickerText, formData.experience_level === 'senior-level' && styles.pickerTextActive]}>Senior</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Gender Preference</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.gender === 'any' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('gender', 'any')}
                  >
                    <Text style={[styles.pickerText, formData.gender === 'any' && styles.pickerTextActive]}>Any</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.gender === 'male' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('gender', 'male')}
                  >
                    <Text style={[styles.pickerText, formData.gender === 'male' && styles.pickerTextActive]}>Male</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.gender === 'female' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('gender', 'female')}
                  >
                    <Text style={[styles.pickerText, formData.gender === 'female' && styles.pickerTextActive]}>Female</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Job Type & Application Settings */}
            <Text style={styles.sectionTitle}>Job Type & Application Settings</Text>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Location Type</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.location_type === 'onsite' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('location_type', 'onsite')}
                  >
                    <Text style={[styles.pickerText, formData.location_type === 'onsite' && styles.pickerTextActive]}>Onsite</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.location_type === 'remote' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('location_type', 'remote')}
                  >
                    <Text style={[styles.pickerText, formData.location_type === 'remote' && styles.pickerTextActive]}>Remote</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Job Type</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.type === 'skilled' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('type', 'skilled')}
                  >
                    <Text style={[styles.pickerText, formData.type === 'skilled' && styles.pickerTextActive]}>Skilled</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.type === 'unskilled' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('type', 'unskilled')}
                  >
                    <Text style={[styles.pickerText, formData.type === 'unskilled' && styles.pickerTextActive]}>Unskilled</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>English Level</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.english === 'basic' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('english', 'basic')}
                  >
                    <Text style={[styles.pickerText, formData.english === 'basic' && styles.pickerTextActive]}>Basic</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.english === 'intermediate' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('english', 'intermediate')}
                  >
                    <Text style={[styles.pickerText, formData.english === 'intermediate' && styles.pickerTextActive]}>Intermediate</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.english === 'fluent' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('english', 'fluent')}
                  >
                    <Text style={[styles.pickerText, formData.english === 'fluent' && styles.pickerTextActive]}>Fluent</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Application Mode</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.job_application_mode === 'online' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('job_application_mode', 'online')}
                  >
                    <Text style={[styles.pickerText, formData.job_application_mode === 'online' && styles.pickerTextActive]}>Online</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.job_application_mode === 'offline' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('job_application_mode', 'offline')}
                  >
                    <Text style={[styles.pickerText, formData.job_application_mode === 'offline' && styles.pickerTextActive]}>Offline</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {/* Job Features */}
            <Text style={styles.sectionTitle}>Job Features</Text>

            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => updateFormData('is_part_time', !formData.is_part_time)}
              >
                <View style={[styles.checkbox, formData.is_part_time && styles.checkboxChecked]}>
                  {formData.is_part_time && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Part-time Job</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => updateFormData('is_flexible_job', !formData.is_flexible_job)}
              >
                <View style={[styles.checkbox, formData.is_flexible_job && styles.checkboxChecked]}>
                  {formData.is_flexible_job && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Flexible Job</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => updateFormData('is_incentives_involved', !formData.is_incentives_involved)}
              >
                <View style={[styles.checkbox, formData.is_incentives_involved && styles.checkboxChecked]}>
                  {formData.is_incentives_involved && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Incentives Involved</Text>
              </TouchableOpacity>
            </View>

            {/* Contact Preferences */}
            <Text style={styles.sectionTitle}>Contact Preferences</Text>

            <View style={styles.checkboxContainer}>
              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => updateFormData('call', !formData.call)}
              >
                <View style={[styles.checkbox, formData.call && styles.checkboxChecked]}>
                  {formData.call && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Allow Phone Calls</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.checkboxRow}
                onPress={() => updateFormData('whatsapp', !formData.whatsapp)}
              >
                <View style={[styles.checkbox, formData.whatsapp && styles.checkboxChecked]}>
                  {formData.whatsapp && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>Allow WhatsApp</Text>
              </TouchableOpacity>
            </View>

            {/* Additional Details */}
            <Text style={styles.sectionTitle}>Additional Details</Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Location *</Text>
              <View style={styles.pickerContainer}>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 1 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 1)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 1 && styles.pickerTextActive]}>Mumbai</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 2 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 2)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 2 && styles.pickerTextActive]}>Delhi</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 3 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 3)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 3 && styles.pickerTextActive]}>Bangalore</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 4 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 4)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 4 && styles.pickerTextActive]}>Chennai</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 5 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 5)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 5 && styles.pickerTextActive]}>Hyderabad</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.pickerButton, formData.location_id_fk === 6 && styles.pickerButtonActive]}
                  onPress={() => updateFormData('location_id_fk', 6)}
                >
                  <Text style={[styles.pickerText, formData.location_id_fk === 6 && styles.pickerTextActive]}>Pune</Text>
                </TouchableOpacity>
              </View>
              {errors.location_id_fk && <Text style={styles.errorText}>{errors.location_id_fk}</Text>}
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Employment Type</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.employment_type_code_fk === 'full-time' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('employment_type_code_fk', 'full-time')}
                  >
                    <Text style={[styles.pickerText, formData.employment_type_code_fk === 'full-time' && styles.pickerTextActive]}>Full-time</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.employment_type_code_fk === 'part-time' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('employment_type_code_fk', 'part-time')}
                  >
                    <Text style={[styles.pickerText, formData.employment_type_code_fk === 'part-time' && styles.pickerTextActive]}>Part-time</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.employment_type_code_fk === 'contract' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('employment_type_code_fk', 'contract')}
                  >
                    <Text style={[styles.pickerText, formData.employment_type_code_fk === 'contract' && styles.pickerTextActive]}>Contract</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Currency</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.currency_code_fk === 'INR' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('currency_code_fk', 'INR')}
                  >
                    <Text style={[styles.pickerText, formData.currency_code_fk === 'INR' && styles.pickerTextActive]}>INR (₹)</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.currency_code_fk === 'USD' && styles.pickerButtonActive]}
                    onPress={() => updateFormData('currency_code_fk', 'USD')}
                  >
                    <Text style={[styles.pickerText, formData.currency_code_fk === 'USD' && styles.pickerTextActive]}>USD ($)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Salary Type</Text>
                <View style={styles.pickerContainer}>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.salary_type === 1 && styles.pickerButtonActive]}
                    onPress={() => updateFormData('salary_type', 1)}
                  >
                    <Text style={[styles.pickerText, formData.salary_type === 1 && styles.pickerTextActive]}>Monthly</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.pickerButton, formData.salary_type === 2 && styles.pickerButtonActive]}
                    onPress={() => updateFormData('salary_type', 2)}
                  >
                    <Text style={[styles.pickerText, formData.salary_type === 2 && styles.pickerTextActive]}>Annual</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Deposit (₹)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={formData.deposit?.toString() || ''}
                  onChangeText={(value) => updateFormData('deposit', value)}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>Salary Details</Text>
              <TextInput
                style={styles.input}
                placeholder="Additional salary information"
                value={formData.salary_detail}
                onChangeText={(value) => updateFormData('salary_detail', value)}
              />
            </View>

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
  dropdownContainer: {
    marginBottom: verticalScale(8),
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(12),
    backgroundColor: '#F8F9FA',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#E9ECEF',
  },
  loadingText: {
    marginLeft: scale(8),
    fontSize: moderateScale(12),
    color: '#666',
  },
  pickerContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: scale(8),
  },
  pickerButton: {
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(8),
    borderRadius: scale(6),
    borderWidth: 1,
    borderColor: '#E9ECEF',
    backgroundColor: '#F8F9FA',
    minWidth: scale(60),
    alignItems: 'center',
  },
  pickerButtonActive: {
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.PRIMARY,
  },
  pickerText: {
    fontSize: moderateScale(12),
    color: '#666',
    fontWeight: '500',
  },
  pickerTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  checkboxContainer: {
    gap: verticalScale(12),
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(8),
  },
  checkbox: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(4),
    borderWidth: 2,
    borderColor: '#E9ECEF',
    backgroundColor: '#fff',
    marginRight: scale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.PRIMARY,
    borderColor: Colors.PRIMARY,
  },
  checkmark: {
    color: '#fff',
    fontSize: moderateScale(12),
    fontWeight: 'bold',
  },
  checkboxLabel: {
    fontSize: moderateScale(14),
    color: '#333',
    fontWeight: '500',
  },
});

export default JobEditForm;
