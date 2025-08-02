// Experience Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { useExperience } from '../../hooks/useExperience';
import ExperienceModal from './ExperienceModal';

const ExperienceSection = () => {
  const { experience, loading, error, addExperience, deleteExperience, updateExperience } = useExperience();
  const [showExperienceModal, setShowExperienceModal] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);

  const handleAddExperience = () => {
    setEditingExperience(null);
    setShowExperienceModal(true);
  };

  const handleEditExperience = (exp) => {
    console.log('handleEditExperience called with:', exp);
    console.log('Experience ID:', exp?.id);
    setEditingExperience(exp);
    setShowExperienceModal(true);
  };

  const handleDeleteExperience = (exp) => {
    console.log('handleDeleteExperience called with:', exp);
    console.log('Experience ID for deletion:', exp?.id);

    if (!exp || !exp.id) {
      Alert.alert('Error', 'Invalid experience data');
      return;
    }

    Alert.alert(
      'Delete Experience',
      `Are you sure you want to delete "${exp.position || 'this position'} at ${exp.company || 'this company'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            console.log('Attempting to delete experience with ID:', exp.id);
            const result = await deleteExperience(exp.id);
            console.log('Delete result:', result);
            if (result && result.success) {
              Alert.alert('Success', 'Experience deleted successfully!');
            } else {
              Alert.alert('Error', result?.error || 'Failed to delete experience');
            }
          }
        }
      ]
    );
  };

  const handleSaveExperience = async (experienceData, experienceId = null) => {
    try {
      console.log('handleSaveExperience called with:');
      console.log('- experienceData:', experienceData);
      console.log('- experienceId:', experienceId);
      console.log('- editingExperience:', editingExperience);

      let result;

      if (experienceId) {
        // Update existing experience
        console.log('Updating experience with ID:', experienceId);
        result = await updateExperience(experienceId, experienceData);
      } else {
        // Add new experience
        console.log('Adding new experience');
        result = await addExperience(experienceData);
      }

      console.log('Save result:', result);
      return result;
    } catch (error) {
      console.error('Error saving experience:', error);
      return { success: false, error: error.message };
    }
  };

  const formatPeriod = (startDate, endDate, isCurrent) => {
    if (!startDate) return 'No date';

    // Format dates to be more readable if they're in ISO format
    const formatDate = (dateString) => {
      if (!dateString) return '';

      // If it's just a year (4 digits), return as is
      if (/^\d{4}$/.test(dateString)) {
        return dateString;
      }

      // Try to parse and format the date
      try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString; // Invalid date, return as is

        return date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short'
        });
      } catch (e) {
        return dateString; // If parsing fails, return original string
      }
    };

    const start = formatDate(startDate);
    const end = isCurrent ? 'Present' : (formatDate(endDate) || 'Present');

    return `${start} - ${end}`;
  };

  if (loading) {
    return (
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="ml-2 text-gray-600">Loading experience...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="briefcase-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">Experience</Text>
          </View>
          <TouchableOpacity onPress={handleAddExperience}>
            <Ionicons name="add-circle-outline" size={20} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
            <Text className="text-red-700 text-sm">{error}</Text>
          </View>
        )}

        {experience.length > 0 ? (
          <View className="mt-2">
            {experience.slice().reverse().map((exp, index) => (
              <View key={exp.id || `experience-${index}`} className="border-l-2 border-blue-400 pl-4 pb-4 mb-4">
                <TouchableOpacity onPress={() => handleEditExperience(exp)}>
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text className="text-base font-semibold text-gray-900">
                        {exp.position || 'Position'}
                      </Text>
                      <Text className="text-sm text-gray-600">
                        {exp.company || 'Company'} • {formatPeriod(exp.startDate, exp.endDate, exp.isCurrent)}
                        {exp.isCurrent && <Text className="text-green-600 font-medium"> (Current)</Text>}
                      </Text>
                      {exp.description && (
                        <Text className="text-sm text-gray-500 mt-1">{exp.description}</Text>
                      )}
                      {exp.salary && exp.salary > 0 && (
                        <Text className="text-sm text-blue-600 mt-1">Salary: ₹{exp.salary.toLocaleString()}</Text>
                      )}
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDeleteExperience(exp);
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
            onPress={handleAddExperience}
            className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="add-circle-outline" size={16} color="#9CA3AF" />
              <Text className="text-gray-500 text-sm ml-2">Add your work experience to showcase your professional background</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Experience Modal */}
      <ExperienceModal
        visible={showExperienceModal}
        onClose={() => setShowExperienceModal(false)}
        onSave={handleSaveExperience}
        editingExperience={editingExperience}
      />
    </>
  );
};

export default ExperienceSection;
