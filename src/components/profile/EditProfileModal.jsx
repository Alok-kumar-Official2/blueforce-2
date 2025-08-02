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
    // Basic Info (Editable)
    name: profileData?.name || '',
    phone: profileData?.phone || '',

    // Profile Fields (matching new API payload structure)
    headline: profileData?.headline || '',
    bio: profileData?.bio || '',
    years_of_experience: profileData?.years_of_experience?.toString() || '',
    current_monthly_salary: profileData?.current_monthly_salary?.toString() || '',
    expected_monthly_salary: profileData?.max_expected_salary?.toString() || '',
    is_available_for_work: profileData?.is_available_for_work ?? true,
    notice_period_days: profileData?.notice_period_days?.toString() || '30',
    city: profileData?.city || '',
    state: profileData?.state || '',
  });
  const [loading, setLoading] = useState(false);

  // Update form data when profileData changes
  useEffect(() => {
    if (profileData) {
      setFormData({
        // Basic Info (Editable)
        name: profileData?.name || '',
        phone: profileData?.phone || '',

        // Profile Fields (matching new API payload structure)
        headline: profileData?.headline || '',
        bio: profileData?.bio || '',
        years_of_experience: profileData?.years_of_experience?.toString() || '',
        current_monthly_salary: profileData?.current_monthly_salary?.toString() || '',
        expected_monthly_salary: profileData?.max_expected_salary?.toString() || '',
        is_available_for_work: profileData?.is_available_for_work ?? true,
        notice_period_days: profileData?.notice_period_days?.toString() || '30',
        city: profileData?.city || '',
        state: profileData?.state || '',
      });
    }
  }, [profileData]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.name || !formData.name.trim()) {
        Alert.alert('Error', 'Name is required');
        return;
      }

      if (!formData.phone || !formData.phone.trim()) {
        Alert.alert('Error', 'Phone number is required');
        return;
      }

      // Prepare API payload according to your new API structure
      const updatePayload = {
        name: formData.name,
        phone: formData.phone,
        profile: {
          headline: formData.headline || null,
          bio: formData.bio || null,
          years_of_experience: formData.years_of_experience ? parseInt(formData.years_of_experience) : null,
          current_monthly_salary: formData.current_monthly_salary ? parseInt(formData.current_monthly_salary) : null,
          expected_monthly_salary: formData.expected_monthly_salary ? parseInt(formData.expected_monthly_salary) : null,
          is_available_for_work: formData.is_available_for_work,
          notice_period_days: formData.notice_period_days ? parseInt(formData.notice_period_days) : 30,
          city: formData.city || null,
          state: formData.state || null
        }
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
              {/* Name */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Full Name</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                />
              </View>

              {/* Phone */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Phone Number</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., +91-9876543210"
                  value={formData.phone}
                  onChangeText={(value) => handleInputChange('phone', value)}
                  keyboardType="phone-pad"
                />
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

              {/* Bio */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Bio</Text>
                <Text className="text-xs text-gray-500 mb-2">Tell us about yourself and your professional experience</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Experienced MERN-stack developer with 5+ years in React and Node.js..."
                  value={formData.bio}
                  onChangeText={(value) => handleInputChange('bio', value)}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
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

              {/* Available for Work */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Available for Work</Text>
                <View className="flex-row items-center">
                  <Switch
                    value={formData.is_available_for_work}
                    onValueChange={(value) => handleInputChange('is_available_for_work', value)}
                    trackColor={{ false: '#767577', true: '#3B82F6' }}
                    thumbColor={formData.is_available_for_work ? '#ffffff' : '#f4f3f4'}
                  />
                  <Text className="ml-3 text-gray-700">
                    {formData.is_available_for_work ? 'Yes, I am available' : 'Not available'}
                  </Text>
                </View>
              </View>

              {/* Notice Period Days */}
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

              {/* Current City */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Current City</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Chennai"
                  value={formData.city}
                  onChangeText={(value) => handleInputChange('city', value)}
                />
              </View>

              {/* Current State */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Current State</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Tamil Nadu"
                  value={formData.state}
                  onChangeText={(value) => handleInputChange('state', value)}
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
