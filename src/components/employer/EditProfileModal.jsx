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

const EditProfileModal = ({ visible, onClose, profileData, onUpdate }) => {
  const [loading, setLoading] = useState(false);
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
        country_code: profileData.companyInfo?.country_code || 'IN',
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
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Company name is required');
      return false;
    }
    if (!formData.email.trim()) {
      Alert.alert('Validation Error', 'Email is required');
      return false;
    }
    if (!formData.contactPerson.trim()) {
      Alert.alert('Validation Error', 'Contact person is required');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      // Prepare data for API
      const updateData = {
        ...formData,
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
      console.error('Update error:', error);
      Alert.alert('Error', error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const renderInput = (label, field, placeholder, keyboardType = 'default', multiline = false) => (
    <View style={styles.inputGroup}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.textInput, multiline && styles.textArea]}
        value={formData[field]}
        onChangeText={(value) => handleInputChange(field, value)}
        placeholder={placeholder}
        placeholderTextColor={COLORS.text.secondary}
        keyboardType={keyboardType}
        multiline={multiline}
        numberOfLines={multiline ? 3 : 1}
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
            {renderInput('Industry Code', 'industry_code_fk', 'e.g., TECH001')}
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
            {renderInput('Phone', 'phone', '+1234567890', 'phone-pad')}
          </View>

          {/* Address Information */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Information</Text>
            {renderInput('Address Line 1', 'line_1', 'Street address')}
            {renderInput('Address Line 2', 'line_2', 'Suite, floor, etc.')}
            {renderInput('City', 'city', 'City name')}
            {renderInput('State', 'state', 'State name')}
            {renderInput('Country Code', 'country_code', 'e.g., IN, US')}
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
};

export default EditProfileModal;