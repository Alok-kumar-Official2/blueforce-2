// Experience Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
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
    setEditingExperience(exp);
    setShowExperienceModal(true);
  };

  const handleDeleteExperience = (exp) => {
    if (!exp || !exp.id) {
      Alert.alert('Error', 'Invalid experience data');
      return;
    }

    Alert.alert(
      'Delete Experience',
      `Are you sure you want to delete "${exp.jobTitle || 'this position'} at ${exp.companyName || 'this company'}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteExperience(exp.id);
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
      let result;

      if (experienceId) {
        // Update existing experience
        result = await updateExperience(experienceId, experienceData);
      } else {
        // Add new experience
        result = await addExperience(experienceData);
      }

      return result;
    } catch (error) {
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
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color={COLORS.primary.black} />
          <Text style={{ color: COLORS.text.secondary }} className="ml-2">Loading experience...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="briefcase-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Experience</Text>
          </View>
          <TouchableOpacity onPress={handleAddExperience}>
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

        {experience.length > 0 ? (
          <View className="mt-2">
            {experience.slice().reverse().map((exp, index) => (
              <View 
                key={exp.id || `experience-${index}`} 
                style={{ borderLeftColor: COLORS.primary.black }}
                className="border-l-2 pl-4 pb-4 mb-4"
              >
                <TouchableOpacity onPress={() => handleEditExperience(exp)}>
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <Text style={{ color: COLORS.text.primary }} className="text-base font-semibold">
                        {exp.jobTitle || 'Position'}
                      </Text>
                      <Text style={{ color: COLORS.text.secondary }} className="text-sm">
                        {exp.companyName || 'Company'} • {formatPeriod(exp.startDate, exp.endDate, exp.isCurrent)}
                        {exp.isCurrent && (
                          <Text style={{ color: COLORS.accent.success }} className="font-medium"> (Current)</Text>
                        )}
                      </Text>
                      {exp.jobDescription && (
                        <Text style={{ color: COLORS.text.secondary }} className="text-sm mt-1">
                          {exp.jobDescription}
                        </Text>
                      )}
                      {exp.salaryIssued && exp.salaryIssued > 0 && (
                        <Text style={{ color: COLORS.primary.black }} className="text-sm mt-1">
                          Salary: ₹{exp.salaryIssued.toLocaleString()}
                        </Text>
                      )}
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={(e) => {
                        e.stopPropagation();
                        handleDeleteExperience(exp);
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
            onPress={handleAddExperience}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="add-circle-outline" size={16} color={COLORS.text.tertiary} />
              <Text style={{ color: COLORS.text.secondary }} className="text-sm ml-2">
                Add your work experience to showcase your professional background
              </Text>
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
