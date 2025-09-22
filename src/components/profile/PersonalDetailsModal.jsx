// Personal Details Modal Component
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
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
import { updatePersonalInfo } from '../../services/api/profileApi';
import DatePicker from '../common/DatePicker';

const PersonalDetailsModal = ({ visible, onClose, profileData, onUpdateSuccess }) => {
  const [formData, setFormData] = useState({
    name: profileData?.name || '', // Add name field to match backend
    languagesKnown: Array.isArray(profileData?.languagesKnown) ? profileData.languagesKnown : [],
    languageInput: '', // For adding new languages
    permanentAddress: {
      addressLine1: profileData?.permanentAddress?.addressLine1 || '',
      addressLine2: profileData?.permanentAddress?.addressLine2 || '',
      city: profileData?.permanentAddress?.city || '',
      state: profileData?.permanentAddress?.state || '',
      zipCode: profileData?.permanentAddress?.zipCode || '',
      country: profileData?.permanentAddress?.country || 'IN',
    },
    gender: profileData?.gender || '',
    dateOfBirth: profileData?.dateOfBirth || '',
    alternateEmail: profileData?.alternateEmail || '',
    alternatePhone: profileData?.alternatePhone || '',
  });
  const [loading, setLoading] = useState(false);
  const [showGenderDropdown, setShowGenderDropdown] = useState(false);

  // Update form data when profileData changes
  useEffect(() => {
    if (profileData) {
      setFormData({
        name: profileData?.name || '', // Add name field to match backend
        languagesKnown: Array.isArray(profileData?.languagesKnown) ? profileData.languagesKnown : [],
        languageInput: '',
        permanentAddress: {
          addressLine1: profileData?.permanentAddress?.addressLine1 || '',
          addressLine2: profileData?.permanentAddress?.addressLine2 || '',
          city: profileData?.permanentAddress?.city || '',
          state: profileData?.permanentAddress?.state || '',
          zipCode: profileData?.permanentAddress?.zipCode || '',
          country: profileData?.permanentAddress?.country || 'IN',
        },
        gender: profileData?.gender || '',
        dateOfBirth: profileData?.dateOfBirth || '',
        alternateEmail: profileData?.alternateEmail || '',
        alternatePhone: profileData?.alternatePhone || '',
      });
    }
  }, [profileData]);

  const handleInputChange = (field, value) => {
    if (field.startsWith('permanentAddress.')) {
      const addressField = field.split('.')[1];
      setFormData(prev => ({
        ...prev,
        permanentAddress: {
          ...prev.permanentAddress,
          [addressField]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  // Add language to the array
  const addLanguage = () => {
    if (formData.languageInput.trim() && !formData.languagesKnown.includes(formData.languageInput.trim())) {
      setFormData(prev => ({
        ...prev,
        languagesKnown: [...prev.languagesKnown, prev.languageInput.trim()],
        languageInput: ''
      }));
    }
  };

  // Remove language from the array
  const removeLanguage = (languageToRemove) => {
    setFormData(prev => ({
      ...prev,
      languagesKnown: prev.languagesKnown.filter(lang => lang !== languageToRemove)
    }));
  };

  // Handle gender selection
  const selectGender = (gender) => {
    handleInputChange('gender', gender);
    setShowGenderDropdown(false);
  };

  const genderOptions = [
    { label: 'Male', value: 'male' },
    { label: 'Female', value: 'female' },
    { label: 'Other', value: 'other' }
  ];

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation - name is required
      if (!formData.name || !formData.name.trim()) {
        Alert.alert('Error', 'Name is required');
        return;
      }

      // Prepare API payload according to backend updatePersonalInfo endpoint
      const updatePayload = {
        name: formData.name.trim(),
        languagesKnown: formData.languagesKnown,
        permanentAddress: {
          addressLine1: formData.permanentAddress.addressLine1 || null,
          addressLine2: formData.permanentAddress.addressLine2 || null,
          city: formData.permanentAddress.city || null,
          state: formData.permanentAddress.state || null,
          zipCode: formData.permanentAddress.zipCode || null,
          country: formData.permanentAddress.country || 'IN'
        },
        gender: formData.gender || null,
        dateOfBirth: formData.dateOfBirth || null,
        alternateEmail: formData.alternateEmail || null,
        alternatePhone: formData.alternatePhone || null
      };

      // Call the API to update personal info
      const result = await updatePersonalInfo(updatePayload);

      // Check if we got a successful response
      if (result) {
        Alert.alert('Success', 'Personal details updated successfully!');
        onUpdateSuccess?.(); // Call the callback to refresh profile data
        // Small delay to ensure API call completes before refresh
        setTimeout(() => {
          onClose();
        }, 100);
      } else {
        Alert.alert('Error', 'Session expired. Please log in again.');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to update personal details');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <View className="flex-1 bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-gray-900">Personal Details</Text>
            <TouchableOpacity
              onPress={handleSave}
              disabled={loading}
              className={`px-4 py-2 rounded-lg ${loading ? 'bg-gray-300' : 'bg-blue-600'}`}
            >
              <Text className={`font-semibold ${loading ? 'text-gray-500' : 'text-white'}`}>
                {loading ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form */}
          <ScrollView
            className="flex-1"
            contentContainerStyle={{
              padding: 16,
              paddingBottom: Platform.OS === 'ios' ? 100 : 80
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            <View className="space-y-4">
              {/* Full Name */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                />
              </View>

              {/* Languages Known */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Languages Known</Text>

                {/* Display existing languages */}
                {formData.languagesKnown.length > 0 && (
                  <View className="mb-3">
                    <View className="flex-row flex-wrap">
                      {formData.languagesKnown.map((language, index) => (
                        <View key={index} className="bg-blue-100 rounded-full px-3 py-1 mr-2 mb-2 flex-row items-center">
                          <Text className="text-blue-800 text-sm">{language}</Text>
                          <TouchableOpacity
                            onPress={() => removeLanguage(language)}
                            className="ml-2"
                          >
                            <Ionicons name="close-circle" size={16} color="#1E40AF" />
                          </TouchableOpacity>
                        </View>
                      ))}
                    </View>
                  </View>
                )}

                {/* Add new language */}
                <View className="flex-row">
                  <TextInput
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-3 text-gray-900 mr-2"
                    placeholder="Add a language (e.g., English)"
                    value={formData.languageInput}
                    onChangeText={(value) => handleInputChange('languageInput', value)}
                    onSubmitEditing={addLanguage}
                  />
                  <TouchableOpacity
                    onPress={addLanguage}
                    className="bg-blue-600 rounded-lg px-4 py-3 justify-center"
                  >
                    <Ionicons name="add" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Gender */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Gender</Text>
                <TouchableOpacity
                  className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between"
                  onPress={() => setShowGenderDropdown(true)}
                >
                  <Text className={`${formData.gender ? 'text-gray-900' : 'text-gray-500'}`}>
                    {formData.gender ? genderOptions.find(option => option.value === formData.gender)?.label : 'Select Gender'}
                  </Text>
                  <Ionicons name="chevron-down" size={20} color="#6B7280" />
                </TouchableOpacity>

                {/* Gender Dropdown Modal */}
                {showGenderDropdown && (
                  <Modal
                    visible={showGenderDropdown}
                    transparent={true}
                    animationType="fade"
                    onRequestClose={() => setShowGenderDropdown(false)}
                  >
                    <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
                      <TouchableOpacity
                        style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
                        onPress={() => setShowGenderDropdown(false)}
                      />
                      <View style={{ backgroundColor: 'white', borderRadius: 12, marginHorizontal: 32, paddingVertical: 16, minWidth: 200 }}>
                        <Text style={{ fontSize: 18, fontWeight: '600', color: '#111827', paddingHorizontal: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: '#E5E7EB' }}>
                          Select Gender
                        </Text>
                        {genderOptions.map((option) => (
                          <TouchableOpacity
                            key={option.value}
                            style={{ paddingHorizontal: 16, paddingVertical: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}
                            onPress={() => selectGender(option.value)}
                          >
                            <Text style={{ color: '#111827', fontSize: 16 }}>{option.label}</Text>
                            {formData.gender === option.value && (
                              <Ionicons name="checkmark" size={20} color="#3B82F6" />
                            )}
                          </TouchableOpacity>
                        ))}
                      </View>
                    </View>
                  </Modal>
                )}
              </View>

              {/* Date of Birth */}
              <DatePicker
                label="Date of Birth"
                value={formData.dateOfBirth}
                onDateChange={(value) => handleInputChange('dateOfBirth', value)}
                placeholder="Select your date of birth"
                mode="date"
              />

              {/* Alternate Email */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Alternate Email</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., alternate@example.com"
                  value={formData.alternateEmail}
                  onChangeText={(value) => handleInputChange('alternateEmail', value)}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              {/* Alternate Phone */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Alternate Phone</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., +1-555-987"
                  value={formData.alternatePhone}
                  onChangeText={(value) => handleInputChange('alternatePhone', value)}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Permanent Address Section */}
              <View className="mt-6">
                <Text className="text-lg font-semibold text-gray-900 mb-4">Permanent Address</Text>
                
                {/* Address Line 1 */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">Address Line 1</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., 193/c Kazikhera Road"
                    value={formData.permanentAddress.addressLine1}
                    onChangeText={(value) => handleInputChange('permanentAddress.addressLine1', value)}
                  />
                </View>

                {/* Address Line 2 */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">Address Line 2 (Optional)</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., Harjindernagar"
                    value={formData.permanentAddress.addressLine2}
                    onChangeText={(value) => handleInputChange('permanentAddress.addressLine2', value)}
                  />
                </View>

                {/* City */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">City</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., Kanpur"
                    value={formData.permanentAddress.city}
                    onChangeText={(value) => handleInputChange('permanentAddress.city', value)}
                  />
                </View>

                {/* State */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">State</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., Uttar Pradesh"
                    value={formData.permanentAddress.state}
                    onChangeText={(value) => handleInputChange('permanentAddress.state', value)}
                  />
                </View>

                {/* Zip Code */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">Zip Code</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., 208007"
                    value={formData.permanentAddress.zipCode}
                    onChangeText={(value) => handleInputChange('permanentAddress.zipCode', value)}
                    keyboardType="numeric"
                  />
                </View>

                {/* Country */}
                <View className="mb-4">
                  <Text className="text-sm font-medium text-gray-700 mb-2">Country</Text>
                  <TextInput
                    className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                    placeholder="e.g., IN"
                    value={formData.permanentAddress.country}
                    onChangeText={(value) => handleInputChange('permanentAddress.country', value)}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default PersonalDetailsModal;
