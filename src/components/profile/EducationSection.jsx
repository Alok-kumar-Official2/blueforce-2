// Education Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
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
      `Are you sure you want to delete "${edu.degree} from ${edu.instituteName}"?`,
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
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color={COLORS.primary.black} />
          <Text style={{ color: COLORS.text.secondary }} className="ml-2">Loading education...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="school-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Education</Text>
          </View>
          <TouchableOpacity onPress={handleAddEducation}>
            <Ionicons name="add-circle-outline" size={20} color={COLORS.primary.black} />
          </TouchableOpacity>
        </View>

        {error && (
          <View 
            style={{ 
              backgroundColor: '#FEF2F2', 
              borderColor: COLORS.accent.error + '40' 
            }} 
            className="border rounded-lg p-3 mb-3"
          >
            <Text style={{ color: COLORS.accent.error }} className="text-sm">{error}</Text>
          </View>
        )}

        {education.length > 0 ? (
          <View className="mt-2">
            {education.slice().reverse().map((edu, index) => (
              <View 
                key={edu.id || `education-${index}`} 
                style={{ borderLeftColor: COLORS.primary.black }}
                className="border-l-2 pl-4 pb-4 mb-4"
              >
                <TouchableOpacity onPress={() => handleEditEducation(edu)}>
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text style={{ color: COLORS.text.primary }} className="text-base font-semibold">
                        {edu.degree}
                      </Text>
                      <Text style={{ color: COLORS.text.secondary }} className="text-sm">
                        {edu.instituteName} • {formatPeriod(edu.startDate, edu.endDate)}
                      </Text>
                      {edu.fieldOfStudy && (
                        <Text style={{ color: COLORS.text.secondary }} className="text-sm">
                          Field: {edu.fieldOfStudy}
                        </Text>
                      )}
                      {edu.percentage && (
                        <Text style={{ color: COLORS.primary.black }} className="text-sm">
                          Score: {edu.percentage}%
                        </Text>
                      )}
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDeleteEducation(edu);
                      }}
                      style={{ 
                        backgroundColor: COLORS.background.secondary,
                        borderColor: COLORS.border.light,
                        elevation: 1
                      }}
                      className="rounded-full w-5 h-5 items-center justify-center ml-3 border"
                    >
                      <Ionicons name="close" size={12} color={COLORS.accent.error} />
                    </TouchableOpacity>
                  </View>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleAddEducation}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-4"
          >
            <Text style={{ color: COLORS.text.secondary }} className="text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color={COLORS.text.tertiary} /> Add your education to showcase your academic background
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
