// Education Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { useEducation } from '../../hooks/useEducation';
import EducationModal from './EducationModal';

const EducationSection = () => {
  const { education, loading, error, addEducation, deleteEducation, updateEducation } = useEducation();
  const [showEducationModal, setShowEducationModal] = useState(false);
  const [editingEducation, setEditingEducation] = useState(null);



  const handleAddEducation = () => {
    setEditingEducation(null);
    setShowEducationModal(true);
  };

  const handleEditEducation = (edu) => {
    setEditingEducation(edu);
    setShowEducationModal(true);
  };

  const handleDeleteEducation = (edu) => {
    Alert.alert(
      'Delete Education',
      `Are you sure you want to delete "${edu.degree} from ${edu.institution}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteEducation(edu.id);
            if (result.success) {
              Alert.alert('Success', 'Education deleted successfully!');
            } else {
              Alert.alert('Error', result.error || 'Failed to delete education');
            }
          }
        }
      ]
    );
  };

  const handleSaveEducation = async (educationData, educationId = null) => {
    try {
      let result;

      if (educationId) {
        // Update existing education
        result = await updateEducation(educationId, educationData);
      } else {
        // Add new education
        result = await addEducation(educationData);
      }

      return result;
    } catch (error) {
      console.error('Error saving education:', error);
      return { success: false, error: error.message };
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';

    // Handle year-only dates (like "2015", "2019")
    if (dateString.toString().length === 4) {
      return dateString.toString();
    }

    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short'
      });
    } catch {
      return dateString.toString();
    }
  };

  const formatPeriod = (startDate, endDate) => {
    const start = formatDate(startDate);
    const end = formatDate(endDate);
    if (start && end) {
      return `${start} - ${end}`;
    } else if (start) {
      return `${start} - Present`;
    }
    return '';
  };

  if (loading) {
    return (
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="ml-2 text-gray-600">Loading education...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="school-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">Education</Text>
          </View>
          <TouchableOpacity onPress={handleAddEducation}>
            <Ionicons name="add-circle-outline" size={20} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
            <Text className="text-red-700 text-sm">{error}</Text>
          </View>
        )}

        {education.length > 0 ? (
          <View className="mt-2">
            {education.slice().reverse().map((edu, index) => (
              <View key={edu.id || `education-${index}`} className="border-l-2 border-blue-400 pl-4 pb-4 mb-4">
                <TouchableOpacity onPress={() => handleEditEducation(edu)}>
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-gray-900">
                        {edu.degree}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        {edu.instituteName} • {formatPeriod(edu.startDate, edu.endDate)}
                      </Text>
                      {edu.fieldOfStudy && (
                        <Text className="text-sm text-gray-500">Field: {edu.fieldOfStudy}</Text>
                      )}
                      {edu.percentage && (
                        <Text className="text-sm text-blue-600">Score: {edu.percentage}%</Text>
                      )}
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDeleteEducation(edu);
                      }}
                      className="bg-red-200 rounded-full w-5 h-5 items-center justify-center ml-3"
                      style={{ elevation: 1 }}
                    >
                      <Ionicons name="close" size={12} color="#DC2626" />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleAddEducation}
            className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4"
          >
            <Text className="text-gray-500 text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color="#9CA3AF" /> Add your education to showcase your academic background
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Education Modal */}
      <EducationModal
        visible={showEducationModal}
        onClose={() => setShowEducationModal(false)}
        onSave={handleSaveEducation}
        editingEducation={editingEducation}
      />
    </>
  );
};

export default EducationSection;
