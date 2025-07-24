// Certification Modal Component for Adding Certifications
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
// Remove the wrong import - we'll use the correct service
import { formatFileSize, pickDocument } from '../../utils/fileUpload';

const CertificationModal = ({ visible, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    certificateName: '',
    certificateDescription: '',
    certificateFile: null
  });
  const [loading, setLoading] = useState(false);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (visible) {
      setFormData({
        certificateName: '',
        certificateDescription: '',
        certificateFile: null
      });
    }
  }, [visible]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.certificateName?.trim()) {
        Alert.alert('Error', 'Certificate name is required');
        return;
      }
      if (!formData.certificateDescription?.trim()) {
        Alert.alert('Error', 'Certificate description is required');
        return;
      }

      // Clean the form data - let the backend handle file upload
      const cleanedData = {
        certificateName: formData.certificateName?.trim() || '',
        certificateDescription: formData.certificateDescription?.trim() || '',
        certificateFile: formData.certificateFile, // Pass the file directly
      };

      // Call the save function passed from parent (which uses certificationsService)
      const result = await onSave(cleanedData);

      if (result && result.success) {
        Alert.alert('Success', 'Certificate added successfully! It will be reviewed by admin.');
        onClose();
      } else {
        Alert.alert('Error', result?.error || 'Failed to add certificate');
      }
    } catch (error) {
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

  const handleFilePicker = async () => {
    try {
      const file = await pickDocument('DOCUMENT');
      if (file) {
        setFormData(prev => ({
          ...prev,
          certificateFile: file
        }));
      }
    } catch (error) {
      console.error('Error picking file:', error);
      Alert.alert('Error', 'Failed to pick file. Please try again.');
    }
  };

  const removeFile = () => {
    setFormData(prev => ({
      ...prev,
      certificateFile: null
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
              Add Certificate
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
              {/* Certificate Name */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Certificate Name *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., AWS Certified Solutions Architect"
                  value={formData.certificateName}
                  onChangeText={(value) => handleInputChange('certificateName', value)}
                />
              </View>

              {/* Certificate Description */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Description *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="Describe the certification and what it covers..."
                  value={formData.certificateDescription}
                  onChangeText={(value) => handleInputChange('certificateDescription', value)}
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />
              </View>

              {/* Certificate File */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Certificate File</Text>
                <Text className="text-xs text-gray-500 mb-3">Upload PDF, JPG, or PNG (max 10MB)</Text>

                {formData.certificateFile ? (
                  <View className="border border-gray-300 rounded-lg p-4">
                    <View className="flex-row items-center justify-between">
                      <View className="flex-1">
                        <Text className="text-sm font-medium text-gray-900">{formData.certificateFile.name}</Text>
                        <Text className="text-xs text-gray-500">
                          {formatFileSize(formData.certificateFile.size)}
                        </Text>
                      </View>
                      <TouchableOpacity onPress={removeFile} className="ml-2">
                        <Ionicons name="close-circle" size={24} color="#EF4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ) : (
                  <TouchableOpacity
                    onPress={handleFilePicker}
                    className="border border-dashed border-gray-300 rounded-lg p-6 items-center"
                  >
                    <Ionicons name="cloud-upload-outline" size={32} color="#9CA3AF" />
                    <Text className="text-gray-500 text-sm mt-2">Tap to upload certificate</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Status Info */}
              <View className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <View className="flex-row items-center">
                  <Ionicons name="information-circle-outline" size={16} color="#D97706" />
                  <Text className="text-yellow-700 text-sm ml-2 font-medium">Status: Pending Review</Text>
                </View>
                <Text className="text-yellow-600 text-xs mt-1">
                  Your certificate will be reviewed by admin before approval.
                </Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default CertificationModal;
