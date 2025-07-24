// Preferences Modal Component for Editing Job Preferences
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

const PreferencesModal = ({ visible, onClose, onSave, preferences = null }) => {
  const [formData, setFormData] = useState({
    preferred_location_ids: [],
    preferred_languages: [],
    is_fluent_in_english: false,
    preferred_work_modes: [],
    preferred_work_shifts: [],
    preferred_employment_types: [],
    preferred_job_roles: []
  });
  const [loading, setLoading] = useState(false);
  const [jobRoleInput, setJobRoleInput] = useState('');

  // Predefined options for dropdowns/selections
  const workModeOptions = ['remote', 'office', 'hybrid'];
  const workShiftOptions = ['day', 'night', 'evening'];
  const employmentTypeOptions = ['full-time', 'part-time', 'contract', 'freelance'];
  const languageOptions = ['English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam', 'Bengali', 'Marathi', 'Gujarati'];

  // Update form data when preferences change
  useEffect(() => {
    if (preferences) {
      console.log('Setting form data from preferences:', preferences);
      setFormData({
        preferred_location_ids: preferences.preferred_location_ids || [],
        preferred_languages: preferences.preferred_languages || [],
        is_fluent_in_english: preferences.is_fluent_in_english || false,
        preferred_work_modes: preferences.preferred_work_modes || [],
        preferred_work_shifts: preferences.preferred_work_shifts || [],
        preferred_employment_types: preferences.preferred_employment_types || [],
        preferred_job_roles: preferences.preferred_job_roles || []
      });
    } else {
      setFormData({
        preferred_location_ids: [],
        preferred_languages: [],
        is_fluent_in_english: false,
        preferred_work_modes: [],
        preferred_work_shifts: [],
        preferred_employment_types: [],
        preferred_job_roles: []
      });
    }
  }, [preferences, visible]);

  const handleSave = async () => {
    try {
      setLoading(true);

      console.log('PreferencesModal - formData before save:', formData);
      
      // Clean the form data
      const cleanedData = {
        preferred_location_ids: formData.preferred_location_ids,
        preferred_languages: formData.preferred_languages,
        is_fluent_in_english: formData.is_fluent_in_english,
        preferred_work_modes: formData.preferred_work_modes,
        preferred_work_shifts: formData.preferred_work_shifts,
        preferred_employment_types: formData.preferred_employment_types,
        preferred_job_roles: formData.preferred_job_roles
      };
      
      console.log('PreferencesModal - cleaned formData:', cleanedData);

      // Call the save function passed from parent
      const result = await onSave(cleanedData);

      if (result && result.success) {
        Alert.alert('Success', 'Preferences updated successfully!');
        onClose();
      } else {
        Alert.alert('Error', result?.error || 'Failed to update preferences');
      }
    } catch (error) {
      console.error('PreferencesModal error:', error);
      Alert.alert('Error', error.message || 'An unexpected error occurred');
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

  // Toggle array item (add/remove)
  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  // Add custom item to array
  const addCustomItem = (field, item) => {
    if (item.trim() && !formData[field].includes(item.trim())) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], item.trim()]
      }));
    }
  };

  // Remove item from array
  const removeItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter(i => i !== item)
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
      >
        <View className="flex-1 bg-white">
          {/* Header */}
          <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#374151" />
            </TouchableOpacity>
            <Text className="text-lg font-semibold text-gray-900">
              Edit Job Preferences
            </Text>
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
          <ScrollView className="flex-1 p-4">
            <View className="space-y-6">
              {/* English Fluency */}
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-gray-700">Fluent in English</Text>
                <Switch
                  value={formData.is_fluent_in_english}
                  onValueChange={(value) => handleInputChange('is_fluent_in_english', value)}
                  trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                  thumbColor={formData.is_fluent_in_english ? '#FFFFFF' : '#F3F4F6'}
                />
              </View>

              {/* Preferred Languages */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Preferred Languages</Text>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {languageOptions.map((lang) => (
                    <TouchableOpacity
                      key={lang}
                      onPress={() => toggleArrayItem('preferred_languages', lang)}
                      className={`px-3 py-2 rounded-full border ${
                        formData.preferred_languages.includes(lang)
                          ? 'bg-blue-100 border-blue-500'
                          : 'bg-gray-100 border-gray-300'
                      }`}
                    >
                      <Text className={`text-xs ${
                        formData.preferred_languages.includes(lang) ? 'text-blue-700' : 'text-gray-700'
                      }`}>
                        {lang}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Show selected languages */}
                {formData.preferred_languages.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {formData.preferred_languages.map((lang, index) => (
                      <View key={index} className="bg-blue-100 px-2 py-1 rounded flex-row items-center">
                        <Text className="text-blue-700 text-xs mr-1">{lang}</Text>
                        <TouchableOpacity onPress={() => removeItem('preferred_languages', lang)}>
                          <Ionicons name="close" size={12} color="#1D4ED8" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Preferred Work Modes */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Preferred Work Modes</Text>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {workModeOptions.map((mode) => (
                    <TouchableOpacity
                      key={mode}
                      onPress={() => toggleArrayItem('preferred_work_modes', mode)}
                      className={`px-3 py-2 rounded-full border ${
                        formData.preferred_work_modes.includes(mode)
                          ? 'bg-green-100 border-green-500'
                          : 'bg-gray-100 border-gray-300'
                      }`}
                    >
                      <Text className={`text-xs capitalize ${
                        formData.preferred_work_modes.includes(mode) ? 'text-green-700' : 'text-gray-700'
                      }`}>
                        {mode}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Show selected work modes */}
                {formData.preferred_work_modes.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {formData.preferred_work_modes.map((mode, index) => (
                      <View key={index} className="bg-green-100 px-2 py-1 rounded flex-row items-center">
                        <Text className="text-green-700 text-xs mr-1 capitalize">{mode}</Text>
                        <TouchableOpacity onPress={() => removeItem('preferred_work_modes', mode)}>
                          <Ionicons name="close" size={12} color="#059669" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Preferred Work Shifts */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Preferred Work Shifts</Text>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {workShiftOptions.map((shift) => (
                    <TouchableOpacity
                      key={shift}
                      onPress={() => toggleArrayItem('preferred_work_shifts', shift)}
                      className={`px-3 py-2 rounded-full border ${
                        formData.preferred_work_shifts.includes(shift)
                          ? 'bg-orange-100 border-orange-500'
                          : 'bg-gray-100 border-gray-300'
                      }`}
                    >
                      <Text className={`text-xs capitalize ${
                        formData.preferred_work_shifts.includes(shift) ? 'text-orange-700' : 'text-gray-700'
                      }`}>
                        {shift}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Show selected work shifts */}
                {formData.preferred_work_shifts.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {formData.preferred_work_shifts.map((shift, index) => (
                      <View key={index} className="bg-orange-100 px-2 py-1 rounded flex-row items-center">
                        <Text className="text-orange-700 text-xs mr-1 capitalize">{shift}</Text>
                        <TouchableOpacity onPress={() => removeItem('preferred_work_shifts', shift)}>
                          <Ionicons name="close" size={12} color="#EA580C" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Preferred Employment Types */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Preferred Employment Types</Text>
                <View className="flex-row flex-wrap gap-2 mb-2">
                  {employmentTypeOptions.map((type) => (
                    <TouchableOpacity
                      key={type}
                      onPress={() => toggleArrayItem('preferred_employment_types', type)}
                      className={`px-3 py-2 rounded-full border ${
                        formData.preferred_employment_types.includes(type)
                          ? 'bg-purple-100 border-purple-500'
                          : 'bg-gray-100 border-gray-300'
                      }`}
                    >
                      <Text className={`text-xs ${
                        formData.preferred_employment_types.includes(type) ? 'text-purple-700' : 'text-gray-700'
                      }`}>
                        {type}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                {/* Show selected employment types */}
                {formData.preferred_employment_types.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {formData.preferred_employment_types.map((type, index) => (
                      <View key={index} className="bg-purple-100 px-2 py-1 rounded flex-row items-center">
                        <Text className="text-purple-700 text-xs mr-1">{type}</Text>
                        <TouchableOpacity onPress={() => removeItem('preferred_employment_types', type)}>
                          <Ionicons name="close" size={12} color="#7C3AED" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              {/* Preferred Job Roles */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Preferred Job Roles</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900 mb-2"
                  placeholder="Enter job role and press Enter (e.g., Software Engineer)"
                  value={jobRoleInput}
                  onChangeText={setJobRoleInput}
                  onSubmitEditing={() => {
                    if (jobRoleInput.trim()) {
                      addCustomItem('preferred_job_roles', jobRoleInput);
                      setJobRoleInput('');
                    }
                  }}
                />
                {/* Show selected job roles */}
                {formData.preferred_job_roles.length > 0 && (
                  <View className="flex-row flex-wrap gap-1 mt-2">
                    {formData.preferred_job_roles.map((role, index) => (
                      <View key={index} className="bg-purple-100 px-2 py-1 rounded flex-row items-center">
                        <Text className="text-purple-700 text-xs mr-1">{role}</Text>
                        <TouchableOpacity onPress={() => removeItem('preferred_job_roles', role)}>
                          <Ionicons name="close" size={12} color="#7C3AED" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default PreferencesModal;
