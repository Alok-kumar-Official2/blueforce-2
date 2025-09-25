import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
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
    View,
} from 'react-native';
import { COLORS } from '../../../constant/colors';
import { useReferenceData } from '../../hooks/useReferenceData';
import DropdownPicker from '../common/DropdownPicker';

const EditProfileModal = ({ visible, onClose, profileData, onUpdate }) => {
  const [loading, setLoading] = useState(false);
  const { referenceData, loading: refDataLoading } = useReferenceData();
  const [formData, setFormData] = useState({
    name: '',
    legal_name: '',
    industry_code_fk: '',
    size: '',
    website: '',
    description: '',
    founded_year: '',
    email: '',
    phone: '',
    contactPerson: '',
    line_1: '',
    line_2: '',
    city: '',
    state: '',
    country_code: '',
    postal_code: '',
  });

  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData.name || '',
        legal_name: profileData.legal_name || '',
        industry_code_fk: profileData.industry_code_fk || '',
        size: profileData.size?.toString() || '',
        website: profileData.companyInfo?.companyWebsite || '',
        description: profileData.companyInfo?.comapnyDescription || '',
        founded_year: profileData.companyInfo?.founded_year?.toString() || '',
        email: profileData.companyInfo?.email || '',
        phone: profileData.companyInfo?.phoneNo || '',
        contactPerson: profileData.companyInfo?.contactPerson || '',
        line_1: profileData.companyInfo?.companyAddress?.split(',')[0] || '',
        line_2: profileData.companyInfo?.companyAddress?.split(',')[1] || '',
        city: profileData.companyInfo?.city || '',
        state: profileData.companyInfo?.state || '',
        country_code: 'IN',
        postal_code: profileData.companyInfo?.postal_code || '',
      });
    }
  }, [profileData]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateForm = () => {
    const errors = [];

    // Required fields validation
    if (!formData.name?.trim()) {
      errors.push('Company name is required');
    }
    if (!formData.email?.trim()) {
      errors.push('Email is required');
    }
    if (!formData.contactPerson?.trim()) {
      errors.push('Contact person is required');
    }

    // Email format validation
    if (formData.email?.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.push('Please enter a valid email address');
      }
    }

    // Phone field is disabled and not validated

    // Website validation (if provided)
    if (formData.website?.trim()) {
      try {
        const url = formData.website.trim().toLowerCase();
        if (!url.startsWith('http://') && !url.startsWith('https://')) {
          // Add protocol if missing
          formData.website = 'https://' + formData.website.trim();
        }
        new URL(formData.website);
      } catch {
        errors.push('Please enter a valid website URL');
      }
    }

    // Company size validation (if provided)
    if (formData.size?.trim()) {
      const size = parseInt(formData.size);
      if (isNaN(size) || size < 1 || size > 10000) {
        errors.push('Company size must be between 1 and 10,000 employees');
      }
    }

    // Founded year validation (if provided)
    if (formData.founded_year?.trim()) {
      const year = parseInt(formData.founded_year);
      const currentYear = new Date().getFullYear();
      if (isNaN(year) || year < 1800 || year > currentYear) {
        errors.push(`Founded year must be between 1800 and ${currentYear}`);
      }
    }

    // Postal code validation (if provided)
    if (formData.postal_code?.trim()) {
      const postalRegex = /^[0-9]{5,6}$/;
      if (!postalRegex.test(formData.postal_code.trim())) {
        errors.push('Please enter a valid postal code (5-6 digits)');
      }
    }

    if (errors.length > 0) {
      Alert.alert('Validation Error', errors.join('\n\n'));
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      // Prepare data for API - exclude phone as it's disabled
      const { phone, ...dataWithoutPhone } = formData;
      const updateData = {
        ...dataWithoutPhone,
        size: parseInt(formData.size) || 0,
        founded_year: parseInt(formData.founded_year) || null,
        is_agency: profileData?.is_agency || false,
      };

      // Remove empty fields
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === '' || updateData[key] === null) {
          delete updateData[key];
        }
      });

      await onUpdate(updateData);
      Alert.alert('Success', 'Profile updated successfully!');
      onClose();
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (label, field, placeholder, keyboardType = 'default', multiline = false, disabled = false) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.textInput, multiline && styles.textArea, disabled && styles.disabledInput]}
        value={formData[field]}
        onChangeText={disabled ? undefined : (value) => handleInputChange(field, value)}
        placeholder={placeholder}
        placeholderTextColor={COLORS.text.secondary}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
        editable={!disabled}
      />
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
    >
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profile</Text>
          <TouchableOpacity 
            onPress={handleSave} 
            style={[styles.saveButton, loading && styles.saveButtonDisabled]}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={COLORS.text.primary} />
            ) : (
              <Text style={styles.saveButtonText}>Save</Text>
            )}
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Company Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Company Information</Text>
            {renderInput('Company Name *', 'name', 'Enter company name')}
            {renderInput('Legal Name', 'legal_name', 'Enter legal company name')}
            <View style={styles.inputContainer}>
              <DropdownPicker
                label="Industry Type"
                placeholder="Select Industry"
                options={referenceData.industries}
                value={formData.industry_code_fk}
                onSelect={(value) => setFormData(prev => ({ ...prev, industry_code_fk: value }))}
                required={false}
                searchable={true}
                displayKey="label"
                valueKey="code"
                disabled={refDataLoading}
              />
            </View>
            {renderInput('Company Size', 'size', 'Number of employees', 'numeric')}
            {renderInput('Website', 'website', 'https://company.com')}
            {renderInput('Founded Year', 'founded_year', 'e.g., 2020', 'numeric')}
            {renderInput('Description', 'description', 'Company description...', 'default', true)}
          </View>

          {/* Contact Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Contact Information</Text>
            {renderInput('Contact Person *', 'contactPerson', 'Enter contact person name')}
            {renderInput('Email *', 'email', 'contact@company.com', 'email-address')}
            {renderInput('Phone', 'phone', '+1234567890', 'phone-pad', false, true)}
          </View>

          {/* Address Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Information</Text>
            {renderInput('Address Line 1', 'line_1', 'Street address')}
            {renderInput('Address Line 2', 'line_2', 'Suite, floor, etc.')}
            {renderInput('City', 'city', 'City name')}
            {renderInput('State', 'state', 'State name')}
            {renderInput('Country Code', 'country_code', 'IN', 'default', false, true)}
            {renderInput('Postal Code', 'postal_code', '123456')}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.background.primary,
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text.primary,
  },
  saveButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: COLORS.text.primary,
    borderRadius: 6,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: COLORS.background.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  section: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.text.primary,
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: COLORS.text.primary,
    backgroundColor: COLORS.background.primary,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  disabledInput: {
    backgroundColor: COLORS.background.secondary,
    color: COLORS.text.muted,
    opacity: 0.6,
  },
};

export default EditProfileModal;