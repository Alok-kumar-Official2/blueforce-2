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
import { LocationService } from '../../services/locationService';

const EditProfileModal = ({ visible, onClose, profileData, onUpdateSuccess }) => {
  const [formData, setFormData] = useState({
    headline: profileData?.headline || '',
    bio: profileData?.bio || '',
    years_of_experience: profileData?.years_of_experience?.toString() || '',
    current_monthly_salary: profileData?.current_monthly_salary?.toString() || '',
    expected_monthly_salary: profileData?.max_expected_salary?.toString() || '',
    is_available_for_work: profileData?.is_available_for_work ?? true,
    notice_period_days: profileData?.notice_period_days?.toString() || '30',
    city: profileData?.current_location?.city || '',
    state: profileData?.current_location?.state || '',
  });
  const [loading, setLoading] = useState(false);
  const [detectedLocationData, setDetectedLocationData] = useState(null);

  // Update form data when profileData changes
  useEffect(() => {
    const initializeProfileData = async () => {
      if (profileData) {
        // Check if user already has a saved location
        const hasCurrentLocation = profileData?.current_location?.city && profileData?.current_location?.state;
        
        let initialCity = '';
        let initialState = '';
        let initialDetectedData = null;

        if (hasCurrentLocation) {
          // User already has a saved location, use it
          initialCity = profileData.current_location.city;
          initialState = profileData.current_location.state;
        } else {
          // User has no saved location, check for cached location from user selection
          try {
            const cachedLocation = await LocationService.getCachedLocation();
            if (cachedLocation && cachedLocation.city && cachedLocation.state) {
              initialCity = cachedLocation.city;
              initialState = cachedLocation.state;
              initialDetectedData = cachedLocation;
            }
          } catch (error) {
            // Silently handle cache read errors
          }
        }

        setFormData({
          headline: profileData?.headline || '',
          bio: profileData?.bio || '',
          years_of_experience: profileData?.years_of_experience?.toString() || '',
          current_monthly_salary: profileData?.current_monthly_salary?.toString() || '',
          expected_monthly_salary: profileData?.max_expected_salary?.toString() || '',
          is_available_for_work: profileData?.is_available_for_work ?? true,
          notice_period_days: profileData?.notice_period_days?.toString() || '30',
          city: initialCity,
          state: initialState,
        });
        
        // Set detected location data if we auto-populated from cache
        setDetectedLocationData(initialDetectedData);
      }
    };

    initializeProfileData();
  }, [profileData]);

  const prepareLocationData = async () => {
    if (!formData.city || !formData.state) return null;

    const roundCoordinate = (coord) => {
      const num = typeof coord === 'string' ? parseFloat(coord) : coord;
      return Math.round(num * 1000000) / 1000000;
    };

    try {
      // Priority 1: Use auto-detected location data if available and city/state match
      if (detectedLocationData && 
          detectedLocationData.city === formData.city && 
          detectedLocationData.state === formData.state) {
        return {
          city: formData.city,
          state: formData.state,
          latitude: roundCoordinate(detectedLocationData.latitude),
          longitude: roundCoordinate(detectedLocationData.longitude),
          country_code: detectedLocationData.country_code || "IN"
        };
      }

      // Priority 2: Try cached location data if city/state matches
      const cachedLocation = await LocationService.getCachedLocation();
      if (cachedLocation && 
          cachedLocation.city === formData.city && 
          cachedLocation.state === formData.state) {
        return {
          city: formData.city,
          state: formData.state,
          latitude: roundCoordinate(cachedLocation.latitude),
          longitude: roundCoordinate(cachedLocation.longitude),
          country_code: cachedLocation.country_code || "IN"
        };
      }

      // Priority 3: Try to get fresh coordinates (fallback)
      const coordinates = await LocationService.getCurrentLocation();
      return {
        city: formData.city,
        state: formData.state,
        latitude: roundCoordinate(coordinates.latitude),
        longitude: roundCoordinate(coordinates.longitude),
        country_code: coordinates.country_code || "IN"
      };

    } catch (locationError) {
      // Use manual entry without coordinates if location services fail
      return {
        city: formData.city.trim(),
        state: formData.state.trim(),
        country_code: "IN"
      };
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.headline || !formData.headline.trim()) {
        Alert.alert('Error', 'Professional headline is required');
        return;
      }

      // Prepare location data
      const locationData = await prepareLocationData();

      // Prepare API payload according to your exact API structure
      const updatePayload = {
        headline: formData.headline,
        bio: formData.bio || null,
        years_of_experience: formData.years_of_experience ? (parseInt(formData.years_of_experience) || null) : null,
        highest_education_level: "Bachelor's Degree",
        current_monthly_salary: formData.current_monthly_salary ? (parseInt(formData.current_monthly_salary) || null) : null,
        expected_monthly_salary: formData.expected_monthly_salary ? (parseInt(formData.expected_monthly_salary) || null) : null,
        is_available_for_work: Boolean(formData.is_available_for_work),
        notice_period_days: formData.notice_period_days ? (parseInt(formData.notice_period_days) || 30) : 30,
        current_location: locationData
      };



      // Call the API to update profile
      const result = await updateProfileData(updatePayload);

      // Check if we got a successful response
      if (result && result.success) {
        // Clear cached location after successful profile update
        try {
          await LocationService.clearLocationCache();
        } catch (clearError) {
          // Silently handle cache clear errors
        }
        
        Alert.alert('Success', result.message || 'Profile updated successfully!');
        onUpdateSuccess?.(); // Call the callback to refresh profile data
        onClose();
      } else if (result) {
        // Clear cached location after successful profile update
        try {
          await LocationService.clearLocationCache();
        } catch (clearError) {
          // Silently handle cache clear errors
        }
        
        Alert.alert('Success', 'Profile updated successfully!');
        onUpdateSuccess?.(); // Call the callback to refresh profile data
        onClose();
      } else {
        Alert.alert('Error', 'Session expired. Please log in again.');
      }
    } catch (error) {
      
      // Handle specific API error responses
      if (error.response?.data?.message) {
        Alert.alert('Server Error', error.response.data.message);
      } else if (error.message?.includes('Years of experience')) {
        Alert.alert('Validation Error', 'Please enter a valid years of experience (0 or positive number).');
      } else if (error.message?.includes('salary')) {
        Alert.alert('Validation Error', 'Please enter valid salary amounts (0 or positive numbers).');
      } else if (error.message?.includes('Latitude and longitude')) {
        Alert.alert('Location Error', 'Location coordinates are required. Please try again or leave location fields empty.');
      } else if (error.message === 'Session expired') {
        Alert.alert('Session Expired', 'Please log in again to continue.');
      } else if (error.message?.includes('Network')) {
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
    
    // Clear auto-detected location data if user manually edits city or state
    if (field === 'city' || field === 'state') {
      setDetectedLocationData(null);
    }
  };

  const handleAutoDetectLocation = async () => {
    try {
      setLoading(true);
      
      // Always get FRESH location data, never use cached data for manual auto-detect
      const locationData = await LocationService.getCompleteLocationData(true);
      
      // Store the complete location data (including coordinates) for later use during save
      setDetectedLocationData(locationData);
      
      // Update the form fields with detected location
      setFormData(prev => ({
        ...prev,
        city: locationData.city,
        state: locationData.state
      }));
      
      Alert.alert(
        'Location Detected',
        `Found: ${locationData.city}, ${locationData.state}\n\nYou can edit these fields if needed before saving.`,
        [{ text: 'OK', style: 'default' }]
      );
      
    } catch (error) {
      Alert.alert(
        'Location Detection Failed',
        'Could not detect your location automatically. Please enter your city and state manually.\n\nYou can enable location access in your device settings for automatic detection.',
        [{ text: 'OK', style: 'default' }]
      );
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

              {/* Auto-Detect Location Button */}
              <View className="mt-2">
                <TouchableOpacity
                  onPress={handleAutoDetectLocation}
                  disabled={loading}
                  className="flex-row items-center justify-center bg-blue-500 rounded-lg py-3 px-4"
                >
                  <Ionicons name="location" size={16} color="white" />
                  <Text className="text-white font-medium ml-2">
                    {loading ? 'Detecting Location...' : 'Auto-Detect My Location'}
                  </Text>
                </TouchableOpacity>
                <Text className="text-xs text-gray-500 mt-2 text-center">
                  This will fill the city and state fields above. You can edit them before saving.
                </Text>
              </View>

              {/* Location Status Info */}
              {(formData.city || formData.state) && (
                <View className="mt-3 p-3 bg-green-50 rounded-lg border border-green-200">
                  <View className="flex-row items-center">
                    <Ionicons name="checkmark-circle" size={16} color="#10b981" />
                    <Text className="text-sm text-green-700 ml-2">
                      Location: {formData.city || 'Not set'}, {formData.state || 'Not set'}
                    </Text>
                  </View>
                  <Text className="text-xs text-green-600 mt-1">
                    You can edit these fields manually or use auto-detect to update them.
                  </Text>
                </View>
              )}




            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default EditProfileModal;
