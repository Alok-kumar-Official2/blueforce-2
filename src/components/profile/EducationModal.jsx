// Education Modal Component for Adding/Editing Education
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
import DatePicker from '../common/DatePicker';

const EducationModal = ({ visible, onClose, onSave, editingEducation = null }) => {
  const [formData, setFormData] = useState({
    instituteName: '',
    degree: '',
    fieldOfStudy: '',
    startDate: '',
    endDate: '',
    percentage: ''
  });
  const [loading, setLoading] = useState(false);

  // Update form data when editing education changes
  useEffect(() => {
    if (editingEducation) {
      setFormData({
        instituteName: editingEducation.instituteName || '',
        degree: editingEducation.degree || '',
        fieldOfStudy: editingEducation.fieldOfStudy || '',
        startDate: editingEducation.startDate || '',
        endDate: editingEducation.endDate || '',
        percentage: editingEducation.percentage ? editingEducation.percentage.toString() : ''
      });
    } else {
      setFormData({
        instituteName: '',
        degree: '',
        fieldOfStudy: '',
        startDate: '',
        endDate: '',
        percentage: ''
      });
    }
  }, [editingEducation, visible]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.instituteName.trim()) {
        Alert.alert('Error', 'Institution name is required');
        return;
      }
      if (!formData.degree.trim()) {
        Alert.alert('Error', 'Degree is required');
        return;
      }



      // Clean the form data - ensure proper data types
      const cleanedData = {
        instituteName: formData.instituteName?.trim() || '',
        degree: formData.degree?.trim() || '',
        fieldOfStudy: formData.fieldOfStudy?.trim() || null,
        startDate: formData.startDate?.trim() || null,
        endDate: formData.endDate?.trim() || null,
        percentage: formData.percentage && formData.percentage.toString().trim()
          ? parseFloat(formData.percentage.toString().trim())
          : null
      };

      console.log('EducationModal - cleaned formData:', cleanedData);

      // Call the save function passed from parent
      const result = await onSave(cleanedData, editingEducation?.id);

      if (result && result.success) {
        Alert.alert('Success', editingEducation ? 'Education updated successfully!' : 'Education added successfully!');
        onClose();
      } else {
        Alert.alert('Error', result?.error || 'Failed to save education');
      }
    } catch (error) {
      console.error('EducationModal error:', error);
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
              {editingEducation ? 'Edit Education' : 'Add Education'}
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
              {/* Institution */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Institution *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Mumbai University, IIT Delhi"
                  value={formData.instituteName}
                  onChangeText={(value) => handleInputChange('instituteName', value)}
                />
              </View>

              {/* Degree */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Degree *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Bachelor of Engineering, Master of Science"
                  value={formData.degree}
                  onChangeText={(value) => handleInputChange('degree', value)}
                />
              </View>

              {/* Field of Study */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Field of Study</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., Computer Science, Mechanical Engineering"
                  value={formData.fieldOfStudy}
                  onChangeText={(value) => handleInputChange('fieldOfStudy', value)}
                />
              </View>

              {/* Start Date */}
              <DatePicker
                label="Start Date"
                value={formData.startDate}
                onDateChange={(value) => handleInputChange('startDate', value)}
                placeholder="Select start year"
                mode="year"
              />

              {/* End Date */}
              <DatePicker
                label="End Date"
                value={formData.endDate}
                onDateChange={(value) => handleInputChange('endDate', value)}
                placeholder="Select end year"
                mode="year"
              />

              {/* Percentage */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Percentage/Score</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., 85.5, 76"
                  value={formData.percentage}
                  onChangeText={(value) => handleInputChange('percentage', value)}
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

export default EducationModal;
