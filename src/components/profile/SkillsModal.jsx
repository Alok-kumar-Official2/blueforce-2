// Skills Modal Component for Adding/Editing Skills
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

const SkillsModal = ({ visible, onClose, onSave, editingSkill = null }) => {
  const [formData, setFormData] = useState({
    name: '',
    proficiency: 'beginner'
  });
  const [loading, setLoading] = useState(false);

  const proficiencyLevels = [
    { value: 'beginner', label: 'Beginner' },
    { value: 'intermediate', label: 'Intermediate' },
    { value: 'advanced', label: 'Advanced' },
    { value: 'expert', label: 'Expert' }
  ];

  // Update form data when editing skill changes
  useEffect(() => {
    if (editingSkill) {
      setFormData({
        name: editingSkill.name || '',
        proficiency: editingSkill.proficiency || 'beginner'
      });
    } else {
      setFormData({
        name: '',
        proficiency: 'beginner'
      });
    }
  }, [editingSkill, visible]);

  const handleSave = async () => {
    try {
      setLoading(true);

      // Basic validation
      if (!formData.name.trim()) {
        Alert.alert('Error', 'Skill name is required');
        return;
      }

      console.log('SkillsModal - editingSkill:', editingSkill);
      console.log('SkillsModal - editingSkill?.id:', editingSkill?.id);
      console.log('SkillsModal - formData:', formData);

      // Call the save function passed from parent
      const result = await onSave(formData, editingSkill?.id);

      if (result && result.success) {
        Alert.alert('Success', editingSkill ? 'Skill updated successfully!' : 'Skill added successfully!');
        onClose();
      } else {
        Alert.alert('Error', result?.error || 'Failed to save skill');
      }
    } catch (error) {
      console.error('SkillsModal error:', error);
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
              {editingSkill ? 'Edit Skill' : 'Add Skill'}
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
              {/* Skill Name */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-2">Skill Name *</Text>
                <TextInput
                  className="border border-gray-300 rounded-lg px-4 py-3 text-gray-900"
                  placeholder="e.g., React, Node.js, Python"
                  value={formData.name}
                  onChangeText={(value) => handleInputChange('name', value)}
                />
              </View>

              {/* Proficiency Level */}
              <View>
                <Text className="text-sm font-medium text-gray-700 mb-3">Proficiency Level *</Text>
                <View className="space-y-2">
                  {proficiencyLevels.map((level) => (
                    <TouchableOpacity
                      key={level.value}
                      onPress={() => handleInputChange('proficiency', level.value)}
                      className={`flex-row items-center p-3 rounded-lg border ${
                        formData.proficiency === level.value
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      <View
                        className={`w-5 h-5 rounded-full border-2 mr-3 ${
                          formData.proficiency === level.value
                            ? 'bg-blue-600 border-blue-600'
                            : 'border-gray-300'
                        }`}
                      >
                        {formData.proficiency === level.value && (
                          <View className="w-2 h-2 bg-white rounded-full m-auto" />
                        )}
                      </View>
                      <View className="flex-1">
                        <Text
                          className={`font-medium ${
                            formData.proficiency === level.value ? 'text-blue-700' : 'text-gray-700'
                          }`}
                        >
                          {level.label}
                        </Text>
                        <Text className="text-xs text-gray-500 mt-1">
                          {level.value === 'beginner' && 'Just starting to learn'}
                          {level.value === 'intermediate' && 'Comfortable with basics'}
                          {level.value === 'advanced' && 'Proficient and experienced'}
                          {level.value === 'expert' && 'Highly skilled and knowledgeable'}
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default SkillsModal;
