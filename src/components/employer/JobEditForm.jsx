import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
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
import { useEmployerProfile } from '../../hooks/useEmployerProfile';
import { useReferenceData } from '../../hooks/useReferenceData';
import { LocationService } from '../../services/locationService';
import logger from '../../utils/logger';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';
import DropdownPicker from '../common/DropdownPicker';

const JobEditForm = ({ visible, onClose, onSubmit, job, loading = false }) => {
  // Load reference data and employer profile
  const { referenceData, loading: refDataLoading } = useReferenceData();
  const { profile: employerProfile } = useEmployerProfile();

  // Valid employment types - EXACTLY matching JobPostForm
  const validEmploymentTypes = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'TEMPORARY', 'INTERNSHIP'];
  // Form state - EXACTLY matching JobPostForm fields only
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    employment_type_code_fk: 'FULL_TIME',
    location: {
      city: '',
      state: '',
      country_code: 'IN',
      latitude: '',
      longitude: ''
    },
    industry: '',
    sub_category_name: '',
    work_mode: 'hybrid',
    work_shift: 'day',
    no_of_openings: '',
    gender: 'any',
    min_experience: '',
    max_experience: '',
    call: true,
    whatsapp: true,
    salary_min: '',
    salary_max: '',
  });

  // Location loading state
  const [locationLoading, setLocationLoading] = useState(false);

  const [errors, setErrors] = useState({});

  // Initialize form with job data when job changes - EXACTLY matching JobPostForm
  useEffect(() => {
    if (job) {
      setFormData({
        // Basic Information - EXACTLY matching JobPostForm
        title: job.title || '',
        description: job.description || '',
        employment_type_code_fk: job.employment_type?.code || 'FULL_TIME',

        // Location - EXACTLY matching JobPostForm
        location: {
          city: job.location?.city || '',
          state: job.location?.state || '',
          country_code: job.location?.country_code || 'IN',
          latitude: job.location?.latitude?.toString() || '',
          longitude: job.location?.longitude?.toString() || ''
        },

        // Job Details - EXACTLY matching JobPostForm
        industry: job.job_details?.category || '',
        sub_category_name: job.job_details?.sub_category || '',
        work_mode: job.job_details?.work_mode || 'hybrid',
        work_shift: job.job_details?.work_shift || 'day',
        no_of_openings: job.job_details?.openings?.toString() || '',
        gender: job.job_details?.gender_preference || 'any',

        // Experience Requirements - EXACTLY matching JobPostForm
        min_experience: job.requirements?.min_experience?.toString() || '',
        max_experience: job.requirements?.max_experience?.toString() || '',

        // Contact Preferences - EXACTLY matching JobPostForm
        call: job.contact_preferences?.call !== undefined ? job.contact_preferences.call : true,
        whatsapp: job.contact_preferences?.whatsapp !== undefined ? job.contact_preferences.whatsapp : true,

        // Salary Information - EXACTLY matching JobPostForm
        salary_min: job.salary?.min?.toString() || '',
        salary_max: job.salary?.max?.toString() || '',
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

  // Location handling functions
  const handleCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      const locationData = await LocationService.getCompleteLocationData(true);

      updateFormData('location', {
        city: locationData.city,
        state: locationData.state,
        country_code: locationData.country_code || 'IN',
        latitude: locationData.latitude.toString(),
        longitude: locationData.longitude.toString()
      });

      Alert.alert(
        'Location Detected',
        `Found: ${locationData.city}, ${locationData.state}`,
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      Alert.alert(
        'Location Error',
        'Could not detect your location. Please enter manually or use company location.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const handleCompanyLocation = () => {
    // Check multiple possible location fields in the profile
    const city = employerProfile?.companyInfo?.city || 
                 employerProfile?.city || 
                 employerProfile?.address?.city ||
                 employerProfile?.line_1;
    
    const state = employerProfile?.companyInfo?.state || 
                  employerProfile?.state || 
                  employerProfile?.address?.state;

    if (city && state) {
      updateFormData('location', {
        city: city,
        state: state,
        country_code: 'IN',
        latitude: '',
        longitude: ''
      });

      Alert.alert(
        'Company Location Used',
        `Using: ${city}, ${state}`,
        [{ text: 'OK', style: 'default' }]
      );
    } else {
      Alert.alert(
        'Company Location Not Available',
        'Please complete your company profile with city and state information first.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  // Validate form - EXACTLY matching JobPostForm
  const validateForm = () => {
    const newErrors = {};

    // Required fields validation
    if (!formData.title.trim()) {
      newErrors.title = 'Job title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Job description is required';
    }

    // Employment type validation (case-sensitive)
    if (!formData.employment_type_code_fk) {
      newErrors.employment_type_code_fk = 'Employment type is required';
    } else if (!validEmploymentTypes.includes(formData.employment_type_code_fk)) {
      newErrors.employment_type_code_fk = 'Invalid employment type selected';
    }

    // Location validation
    if (!formData.location.city.trim() || !formData.location.state.trim()) {
      newErrors.location = 'City and state are required for location';
    }

    // Optional salary validation
    if (formData.salary_min && formData.salary_max) {
      if (parseInt(formData.salary_min) >= parseInt(formData.salary_max)) {
        newErrors.salary_max = 'Maximum salary must be greater than minimum salary';
      }
    }

    // Experience validation
    if (formData.min_experience && formData.max_experience) {
      if (parseInt(formData.min_experience) >= parseInt(formData.max_experience)) {
        newErrors.max_experience = 'Maximum experience must be greater than minimum experience';
      }
    }

    // Number of openings validation
    if (!formData.no_of_openings || formData.no_of_openings <= 0) {
      newErrors.no_of_openings = 'Number of openings is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const prepareLocationData = async (locationData) => {
    try {
      // If coordinates are already provided, use them
      if (locationData.latitude && locationData.longitude) {
        return {
          city: locationData.city.trim(),
          state: locationData.state.trim(),
          country_code: locationData.country_code || 'IN',
          latitude: locationData.latitude,
          longitude: locationData.longitude
        };
      }

      // Try to get coordinates from geocoding service using city and state
      const cityState = `${locationData.city.trim()}, ${locationData.state.trim()}, India`;
      console.log('Geocoding job location:', cityState);
      
      // Use expo-location's geocoding
      const geocodeResults = await Location.geocodeAsync(cityState);
      
      if (geocodeResults && geocodeResults.length > 0) {
        const coords = geocodeResults[0];
        console.log('Geocoded coordinates for job:', coords.latitude, coords.longitude);
        
        return {
          city: locationData.city.trim(),
          state: locationData.state.trim(),
          country_code: locationData.country_code || 'IN',
          latitude: coords.latitude.toString(),
          longitude: coords.longitude.toString()
        };
      }
      
      // If geocoding fails, use location without coordinates (better than wrong coordinates)
      console.log('Geocoding failed for job location, saving without coordinates');
      return {
        city: locationData.city.trim(),
        state: locationData.state.trim(),
        country_code: locationData.country_code || 'IN'
      };
    } catch (error) {
      console.error('Error geocoding job location:', error);
      // Return location without coordinates if geocoding fails
      return {
        city: locationData.city.trim(),
        state: locationData.state.trim(),
        country_code: locationData.country_code || 'IN'
      };
    }
  };

  // Handle form submission - EXACTLY matching JobPostForm
  const handleSubmit = async () => {
    if (!validateForm()) {
      Alert.alert('Validation Error', 'Please fill in all required fields correctly.');
      return;
    }

    try {
      // Prepare data EXACTLY like JobPostForm
      const submitData = {
        // Required fields
        title: formData.title.trim(),
        description: formData.description.trim(),
        employment_type_code_fk: formData.employment_type_code_fk,

        // Location object (required)
        location: await prepareLocationData(formData.location),

        // Optional fields with proper data types
        work_mode: formData.work_mode || 'hybrid',
        work_shift: formData.work_shift || 'day',
        no_of_openings: parseInt(formData.no_of_openings) || 1,
        gender: formData.gender || 'any',
        min_experience: parseInt(formData.min_experience) || 0,
        max_experience: parseInt(formData.max_experience) || 0,
        industry: formData.industry || '',
        sub_category_name: formData.sub_category_name || '',
        call: Boolean(formData.call),
        whatsapp: Boolean(formData.whatsapp),
        salary_min: parseInt(formData.salary_min) || 0,
        salary_max: parseInt(formData.salary_max) || 0,
      };

      logger.debug('Submitting edit job data:', submitData);
      await onSubmit(job.id, submitData);
    } catch (error) {
      logger.error('Error updating job:', error);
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
            {/* Basic Information - EXACTLY matching JobPostForm */}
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
                label="Employment Type *"
                placeholder="Select Employment Type"
                options={validEmploymentTypes.map(type => ({
                  code: type,
                  label: type.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())
                }))}
                value={formData.employment_type_code_fk}
                onSelect={(value) => updateFormData('employment_type_code_fk', value)}
                error={errors.employment_type_code_fk}
                required={true}
                searchable={false}
                displayKey="label"
                valueKey="code"
                disabled={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <DropdownPicker
                label="Industry Category"
                placeholder="Select Industry Category"
                options={referenceData.industries}
                value={formData.industry}
                onSelect={(value) => updateFormData('industry', value)}
                error={errors.industry}
                required={false}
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

            {/* Location Section with Options - EXACTLY matching JobPostForm */}
            <Text style={styles.sectionTitle}>Job Location *</Text>

            {/* Location Options */}
            <View style={styles.locationOptionsContainer}>
              <TouchableOpacity
                style={styles.locationOptionButton}
                onPress={handleCurrentLocation}
                disabled={locationLoading}
              >
                <Ionicons name="location" size={20} color="#000000" />
                <Text style={styles.locationOptionText}>
                  {locationLoading ? 'Detecting...' : 'Use Current Location'}
                </Text>
                {locationLoading && <ActivityIndicator size="small" color="#000000" />}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.locationOptionButton}
                onPress={handleCompanyLocation}
              >
                <Ionicons name="business" size={20} color="#000000" />
                <Text style={styles.locationOptionText}>Use Company Location</Text>
              </TouchableOpacity>
            </View>

            {/* Manual Location Input */}
            <Text style={styles.subSectionTitle}>Or Enter Manually:</Text>
            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>City *</Text>
                <TextInput
                  style={[styles.input, errors.location && styles.inputError]}
                  placeholder="e.g. Bangalore"
                  value={formData.location.city}
                  onChangeText={(value) => updateFormData('location', {...formData.location, city: value})}
                />
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>State *</Text>
                <TextInput
                  style={[styles.input, errors.location && styles.inputError]}
                  placeholder="e.g. Karnataka"
                  value={formData.location.state}
                  onChangeText={(value) => updateFormData('location', {...formData.location, state: value})}
                />
              </View>
            </View>
            {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}

            {/* Job Details - EXACTLY matching JobPostForm */}
            <Text style={styles.sectionTitle}>Job Details</Text>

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

            {/* Salary Information - EXACTLY matching JobPostForm */}
            <Text style={styles.sectionTitle}>Salary Information</Text>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Min Salary (₹)</Text>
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
                <Text style={styles.label}>Max Salary (₹)</Text>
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

            {/* Work Preferences - EXACTLY matching JobPostForm */}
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

            <View style={styles.inputContainer}>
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

            {/* Experience Requirements - EXACTLY matching JobPostForm */}
            <Text style={styles.sectionTitle}>Experience Requirements</Text>

            <View style={styles.row}>
              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Min Experience (Years)</Text>
                <TextInput
                  style={[styles.input, errors.min_experience && styles.inputError]}
                  placeholder="0"
                  value={formData.min_experience}
                  onChangeText={(value) => updateFormData('min_experience', value)}
                  keyboardType="numeric"
                />
                {errors.min_experience && <Text style={styles.errorText}>{errors.min_experience}</Text>}
              </View>

              <View style={[styles.inputContainer, styles.halfWidth]}>
                <Text style={styles.label}>Max Experience (Years)</Text>
                <TextInput
                  style={[styles.input, errors.max_experience && styles.inputError]}
                  placeholder="10"
                  value={formData.max_experience}
                  onChangeText={(value) => updateFormData('max_experience', value)}
                  keyboardType="numeric"
                />
                {errors.max_experience && <Text style={styles.errorText}>{errors.max_experience}</Text>}
              </View>
            </View>

            {/* Contact Preferences - EXACTLY matching JobPostForm */}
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


            <View style={styles.bottomPadding} />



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
  // Location option styles - EXACTLY matching JobPostForm
  locationOptionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
    gap: scale(12),
  },
  locationOptionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(16),
    backgroundColor: '#F8F9FA',
    borderRadius: scale(8),
    borderWidth: 1,
    borderColor: '#E9ECEF',
    gap: scale(8),
  },
  locationOptionText: {
    fontSize: moderateScale(14),
    color: '#000000',
    fontWeight: '500',
  },
  subSectionTitle: {
    fontSize: moderateScale(14),
    fontWeight: '600',
    color: '#374151',
    marginBottom: verticalScale(12),
    marginTop: verticalScale(8),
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
