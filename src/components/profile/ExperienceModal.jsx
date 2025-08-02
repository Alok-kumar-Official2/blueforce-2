// Experience Modal Component for Adding/Editing Experience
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
import DatePicker from '../common/DatePicker';

const ExperienceModal = ({ visible, onClose, onSave, editingExperience = null }) => {
  const [formData, setFormData] = useState({
    company: '',
    position: '',
    start_date: '',
    end_date: '',
    description: '',
    is_current: false,
    salary: ''
  });
  const [loading, setLoading] = useState(false);

  // Update form data when editing experience changes
  useEffect(() => {
    if (editingExperience) {

      setFormData({
        company: editingExperience.company || '',
        position: editingExperience.position || '',
        start_date: editingExperience.startDate || '',
        end_date: editingExperience.endDate || '',
        description: editingExperience.description || '',
        is_current: editingExperience.isCurrent || false,
        salary: editingExperience.salary ? editingExperience.salary.toString() : ''
      });
    } else {
      setFormData({
        company: '',
        position: '',
        start_date: '',
        end_date: '',
        description: '',
        is_current: false,
        salary: ''
      });
    }
  }, [editingExperience, visible]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.company?.trim()) {
        Alert.alert('Error', 'Company name is required');
        return;
      }
      if (!formData.position?.trim()) {
        Alert.alert('Error', 'Position is required');
        return;
      }



      // Clean the form data - try matching the API's internal field names based on response structure
      const cleanedData = {
        company_name: formData.company?.trim() || '',
        job_title: formData.position?.trim() || '',
        start_date: formData.start_date?.trim() || null,
        end_date: formData.is_current ? null : (formData.end_date?.trim() || null),
        description: formData.description?.trim() || null,
        is_current: formData.is_current
      };

      // Add salary if provided (convert to number)
      if (formData.salary && formData.salary.toString().trim()) {
        const salaryValue = parseInt(formData.salary.toString().trim());
        if (!isNaN(salaryValue) && salaryValue > 0) {
          cleanedData.monthly_salary = salaryValue;
        }
      } else {
        // Ensure monthly_salary is not included if no salary provided
        cleanedData.monthly_salary = null;
      }

      console.log('ExperienceModal - cleaned formData:', cleanedData);

      // Call the save function passed from parent
      const result = await onSave(cleanedData, editingExperience?.id);

      if (result && result.success) {
        Alert.alert('Success', editingExperience ? 'Experience updated successfully!' : 'Experience added successfully!');
        onClose();
      } else {
        Alert.alert('Error', result?.error || 'Failed to save experience');
      }
    } catch (error) {
      console.error('ExperienceModal error:', error);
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
              {editingExperience ? 'Edit Experience' : 'Add Experience'}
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
              {/* Company */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Company *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Tech Corp, ABC Industries"
                  value={formData.company}
                  onChangeText={(value) => handleInputChange('company', value)}
                />
              </View>

              {/* Position */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2"> Position *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Software Developer, Project Manager"
                  value={formData.position}
                  onChangeText={(value) => handleInputChange('position', value)}
                />
              </View>

              {/* Start Date */}
              <DatePicker
                label="Start Date"
                value={formData.start_date}
                onDateChange={(value) => handleInputChange('start_date', value)}
                placeholder="Select start date"
                mode="date"
              />

              {/* Current Job Toggle */}
              <View className="flex-row items-center justify-between">
                <Text className="text-sm font-medium text-gray-700">I currently work here</Text>
                <Switch
                  value={formData.is_current}
                  onValueChange={(value) => handleInputChange('is_current', value)}
                  trackColor={{ false: '#D1D5DB', true: '#3B82F6' }}
                  thumbColor={formData.is_current ? '#FFFFFF' : '#F3F4F6'}
                />
              </View>

              {/* End Date - only show if not current */}
              {!formData.is_current && (
                <DatePicker
                  label="End Date"
                  value={formData.end_date}
                  onDateChange={(value) => handleInputChange('end_date', value)}
                  placeholder="Select end date"
                  mode="date"
                />
              )}

              {/* Description */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Description</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Describe your role and responsibilities..."
                  value={formData.description}
                  onChangeText={(value) => handleInputChange('description', value)}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Salary */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Monthly Salary (₹)</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 50000"
                  value={formData.salary}
                  onChangeText={(value) => handleInputChange('salary', value)}
                  keyboardType="numeric"
                />
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default ExperienceModal;
