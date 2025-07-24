// Edit Profile Modal Component
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { updateProfileData } from '../../services/api/profileApi';
import DatePicker from '../common/DatePicker';

// Helper function to format location object for editing
const formatLocationForEdit = (locationObj) => {
  if (!locationObj) return '';
  if (typeof locationObj === 'string') return locationObj;
  if (typeof locationObj === 'object') {
    const parts = [];
    if (locationObj.city) parts.push(locationObj.city);
    if (locationObj.region) parts.push(locationObj.region);
    if (locationObj.country_code) parts.push(locationObj.country_code);
    return parts.length > 0 ? parts.join(', ') : '';
  }
  return '';
};

const EditProfileModal = ({ visible, onClose, profileData }) => {
  const [formData, setFormData] = useState({
    // Basic Info (Read-only)
    name: profileData?.name || '',
    email: profileData?.email || '',
    phone: profileData?.phone || '',

    // Editable Profile Fields (matching API payload)
    headline: profileData?.headline || '',
    bio: profileData?.bio || '',
    years_of_experience: profileData?.years_of_experience?.toString() || profileData?.yearsOfExperience?.toString() || '',
    highest_education_level: profileData?.highest_education_level || profileData?.highestEducationLevel || '',
    current_monthly_salary: profileData?.current_monthly_salary?.toString() || profileData?.currentMonthlySalary?.toString() || '',
    expected_monthly_salary: profileData?.expected_monthly_salary?.toString() || profileData?.maxExpectedSalary?.toString() || '',
    notice_period_days: profileData?.notice_period_days?.toString() || '30',
    location_id_fk: profileData?.location_id_fk || profileData?.currentLocationId || '',
    is_available_for_work: profileData?.is_available_for_work !== undefined ? profileData?.is_available_for_work : true,

    // Address Fields
    addressLine1: profileData?.personalInfo?.permanentAddress?.addressLine1 || profileData?.addressLine1 || '',
    addressLine2: profileData?.personalInfo?.permanentAddress?.addressLine2 || profileData?.addressLine2 || '',
    city: profileData?.personalInfo?.permanentAddress?.city || profileData?.city || '',
    state: profileData?.personalInfo?.permanentAddress?.state || profileData?.state || '',
    postalCode: profileData?.personalInfo?.permanentAddress?.postalCode || profileData?.postalCode || '',

    // Personal Info
    dateOfBirth: profileData?.personalInfo?.dateOfBirth || profileData?.dateOfBirth || '',
    gender: profileData?.personalInfo?.gender || profileData?.gender || '',
  });
  const [loading, setLoading] = useState(false);

  // Update form data when profileData changes
  useEffect(() => {
    if (profileData) {
      setFormData({
        // Basic Info (Read-only)
        name: profileData?.name || '',
        email: profileData?.email || '',
        phone: profileData?.phone || '',

        // Editable Profile Fields (matching API payload)
        headline: profileData?.headline || '',
        bio: profileData?.bio || '',
        years_of_experience: profileData?.years_of_experience?.toString() || profileData?.yearsOfExperience?.toString() || '',
        highest_education_level: profileData?.highest_education_level || profileData?.highestEducationLevel || '',
        current_monthly_salary: profileData?.current_monthly_salary?.toString() || profileData?.currentMonthlySalary?.toString() || '',
        expected_monthly_salary: profileData?.expected_monthly_salary?.toString() || profileData?.maxExpectedSalary?.toString() || '',
        notice_period_days: profileData?.notice_period_days?.toString() || '30',
        location_id_fk: profileData?.location_id_fk || profileData?.currentLocationId || '',
        is_available_for_work: profileData?.is_available_for_work !== undefined ? profileData?.is_available_for_work : true,

        // Address Fields
        addressLine1: profileData?.personalInfo?.permanentAddress?.addressLine1 || profileData?.addressLine1 || '',
        addressLine2: profileData?.personalInfo?.permanentAddress?.addressLine2 || profileData?.addressLine2 || '',
        city: profileData?.personalInfo?.permanentAddress?.city || profileData?.city || '',
        state: profileData?.personalInfo?.permanentAddress?.state || profileData?.state || '',
        postalCode: profileData?.personalInfo?.permanentAddress?.postalCode || profileData?.postalCode || '',

        // Personal Info
        dateOfBirth: profileData?.personalInfo?.dateOfBirth || profileData?.dateOfBirth || '',
        gender: profileData?.personalInfo?.gender || profileData?.gender || '',
      });
    }
  }, [profileData]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.name.trim()) {
        Alert.alert('Error', 'Name is required');
        return;
      }

      if (!formData.email.trim()) {
        Alert.alert('Error', 'Email is required');
        return;
      }

      // Prepare API payload according to your API structure
      const updatePayload = {
        headline: formData.headline || null,
        bio: formData.bio || null,
        years_of_experience: formData.years_of_experience ? parseInt(formData.years_of_experience) : null,
        highest_education_level: formData.highest_education_level || null,
        current_monthly_salary: formData.current_monthly_salary ? parseInt(formData.current_monthly_salary) : null,
        expected_monthly_salary: formData.expected_monthly_salary ? parseInt(formData.expected_monthly_salary) : null,
        notice_period_days: formData.notice_period_days ? parseInt(formData.notice_period_days) : 30,
        location_id_fk: formData.location_id_fk || null,
        is_available_for_work: formData.is_available_for_work,
        addressLine1: formData.addressLine1 || null,
        addressLine2: formData.addressLine2 || null,
        city: formData.city || null,
        state: formData.state || null,
        postalCode: formData.postalCode || null
      };

      // Call the API directly to update profile
      const result = await updateProfileData(updatePayload);

      // Check if we got a successful response
      if (result) {
        // API call was successful
        Alert.alert('Success', 'Profile updated successfully!');
        onClose();
      } else {
        // API returned null (likely due to token expiration)
        Alert.alert('Error', 'Session expired. Please log in again.');
      }
    } catch (error) {
      // Handle specific error cases
      if (error.message === 'Session expired') {
        Alert.alert('Session Expired', 'Please log in again to continue.');
      } else if (error.message.includes('Network')) {
        Alert.alert('Network Error', 'Please check your internet connection and try again.');
      } else {
        Alert.alert('Error', error.message || 'Failed to update profile. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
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
            <Text className="text-lg font-semibold text-gray-900">Edit Profile</Text>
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
              paddingBottom: Platform.OS === 'ios' ? 100 : 80 // Extra padding for keyboard
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled={true}
          >
            <View className="space-y-4">
              {/* Name (Read-only) */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                <View className="border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">
                  <Text className="text-gray-600">{formData.name || 'Not provided'}</Text>
                </View>
                <Text className="text-xs text-gray-500 mt-1">Contact support to change your name</Text>
              </View>

              {/* Email (Read-only) */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Email</Text>
                <View className="border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">
                  <Text className="text-gray-600">{formData.email || 'Not provided'}</Text>
                </View>
                <Text className="text-xs text-gray-500 mt-1">Contact support to change your email</Text>
              </View>

              {/* Phone (Read-only) */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Phone Number</Text>
                <View className="border border-gray-200 rounded-lg px-4 py-3 bg-gray-50">
                  <Text className="text-gray-600">{formData.phone || 'Not provided'}</Text>
                </View>
                <Text className="text-xs text-gray-500 mt-1">Contact support to change your phone</Text>
              </View>

              {/* Headline */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Professional Headline</Text>
                <Text className="text-xs text-gray-500 mb-2">A brief summary of your professional identity (e.g., "Senior Software Engineer | React Expert")</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Senior Software Engineer | React Expert"
                  value={formData.headline}
                  onChangeText={(value) => handleInputChange('headline', value)}
                />
              </View>

              {/* Education Status */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Currently Pursuing Education</Text>
                <View className="flex-row items-center">
                  <TouchableOpacity
                    className={`flex-row items-center mr-6 ${formData.isCurrentlyPursuingEducation ? 'opacity-100' : 'opacity-60'}`}
                    onPress={() => handleInputChange('isCurrentlyPursuingEducation', true)}
                  >
                    <View className={`w-5 h-5 rounded-full border-2 mr-2 ${formData.isCurrentlyPursuingEducation ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                      {formData.isCurrentlyPursuingEducation && <View className="w-2 h-2 bg-white rounded-full m-auto" />}
                    </View>
                    <Text className="text-gray-700">Yes</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    className={`flex-row items-center ${!formData.isCurrentlyPursuingEducation ? 'opacity-100' : 'opacity-60'}`}
                    onPress={() => handleInputChange('isCurrentlyPursuingEducation', false)}
                  >
                    <View className={`w-5 h-5 rounded-full border-2 mr-2 ${!formData.isCurrentlyPursuingEducation ? 'bg-blue-600 border-blue-600' : 'border-gray-300'}`}>
                      {!formData.isCurrentlyPursuingEducation && <View className="w-2 h-2 bg-white rounded-full m-auto" />}
                    </View>
                    <Text className="text-gray-700">No</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Highest Education Level */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Highest Education Level</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Bachelor's Degree, Master's Degree"
                  value={formData.highest_education_level}
                  onChangeText={(value) => handleInputChange('highest_education_level', value)}
                />
              </View>

              {/* Years of Experience */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Years of Experience</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Enter years of experience"
                  value={formData.years_of_experience}
                  onChangeText={(value) => handleInputChange('years_of_experience', value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Current Monthly Salary */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Current Monthly Salary (₹)</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 75000"
                  value={formData.current_monthly_salary}
                  onChangeText={(value) => handleInputChange('current_monthly_salary', value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Expected Monthly Salary */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Expected Monthly Salary (₹)</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 120000"
                  value={formData.expected_monthly_salary}
                  onChangeText={(value) => handleInputChange('expected_monthly_salary', value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Notice Period */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Notice Period (Days)</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 30"
                  value={formData.notice_period_days}
                  onChangeText={(value) => handleInputChange('notice_period_days', value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Available for Work */}
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-gray-700">Available for Work</Text>
                <Switch
                  value={formData.is_available_for_work}
                  onValueChange={(value) => handleInputChange('is_available_for_work', value)}
                  trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                  thumbColor={formData.is_available_for_work ? '#FFFFFF' : '#F3F4F6'}
                />
              </View>

              {/* Preferred Location */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Preferred Location ID</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., mumbai-001"
                  value={formData.location_id_fk}
                  onChangeText={(value) => handleInputChange('location_id_fk', value)}
                />
              </View>

              {/* Address Line 1 */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Address Line 1</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 123 Main Street"
                  value={formData.addressLine1}
                  onChangeText={(value) => handleInputChange('addressLine1', value)}
                />
              </View>

              {/* Address Line 2 */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Address Line 2 (Optional)</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Apartment 4B"
                  value={formData.addressLine2}
                  onChangeText={(value) => handleInputChange('addressLine2', value)}
                />
              </View>

              {/* City */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">City</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Mumbai"
                  value={formData.city}
                  onChangeText={(value) => handleInputChange('city', value)}
                />
              </View>

              {/* State */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">State</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Maharashtra"
                  value={formData.state}
                  onChangeText={(value) => handleInputChange('state', value)}
                />
              </View>

              {/* Postal Code */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Postal Code</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 400001"
                  value={formData.postalCode}
                  onChangeText={(value) => handleInputChange('postalCode', value)}
                  keyboardType="numeric"
                />
              </View>

              {/* Country Code */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Country Code</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., IN"
                  value={formData.countryCode}
                  onChangeText={(value) => handleInputChange('countryCode', value)}
                />
              </View>

              {/* Gender */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Gender</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Male, Female, Other"
                  value={formData.gender}
                  onChangeText={(value) => handleInputChange('gender', value)}
                />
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
                  placeholder="Enter alternate email"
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
                  placeholder="Enter alternate phone number"
                  value={formData.alternatePhone}
                  onChangeText={(value) => handleInputChange('alternatePhone', value)}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Bio */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Bio</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Tell us about yourself, your skills, and experience..."
                  value={formData.bio}
                  onChangeText={(value) => handleInputChange('bio', value)}
                  multiline
                  numberOfLines={6}
                  textAlignVertical="top"
                  style={{
                    minHeight: 120,
                    maxHeight: 200
                  }}
                  scrollEnabled={true}
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EditProfileModal;
