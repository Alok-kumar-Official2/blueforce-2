// Skills Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { useSkills } from '../../hooks/useSkills';
import SkillsModal from './SkillsModal';

const SkillsSection = () => {
  const { skills, loading, error, addSkill, deleteSkill, updateSkill } = useSkills();
  const [showSkillsModal, setShowSkillsModal] = useState(false);
  const [editingSkill, setEditingSkill] = useState(null);

  const handleAddSkill = () => {
    setEditingSkill(null);
    setShowSkillsModal(true);
  };

  const handleEditSkill = (skill) => {
    setEditingSkill(skill);
    setShowSkillsModal(true);
  };

  const handleDeleteSkill = (skill) => {
    Alert.alert(
      'Delete Skill',
      `Are you sure you want to delete "${skill.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteSkill(skill.id);
            if (result.success) {
              Alert.alert('Success', 'Skill deleted successfully!');
            } else {
              Alert.alert('Error', result.error || 'Failed to delete skill');
            }
          }
        }
      ]
    );
  };

  const handleSaveSkill = async (skillData, skillId = null) => {
    try {
      console.log('handleSaveSkill called with:', { skillData, skillId });
      let result;

      if (skillId) {
        // Update existing skill
        console.log('Updating skill with ID:', skillId);
        result = await updateSkill(skillId, skillData);
      } else {
        // Add new skill
        console.log('Adding new skill');
        result = await addSkill(skillData);
      }

      return result;
    } catch (error) {
      console.error('Error saving skill:', error);
      return { success: false, error: error.message };
    }
  };

  const getProficiencyColor = (proficiency) => {
    switch (proficiency?.toLowerCase()) {
      case 'beginner':
        return 'bg-yellow-100 text-yellow-700';
      case 'intermediate':
        return 'bg-blue-100 text-blue-700';
      case 'advanced':
        return 'bg-green-100 text-green-700';
      case 'expert':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="ml-2 text-gray-600">Loading skills...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="hammer-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">Skills</Text>
          </View>
          <TouchableOpacity onPress={handleAddSkill}>
            <Ionicons name="add-circle-outline" size={20} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {error && (
          <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
            <Text className="text-red-700 text-sm">{error}</Text>
          </View>
        )}

        {skills.length > 0 ? (
          <View className="flex-row flex-wrap gap-4">
            {skills.map((skill, index) => (
              <View key={skill.id || `skill-${index}`} className="relative">
                <TouchableOpacity
                  onPress={() => handleEditSkill(skill)}
                  className={`rounded-full px-4 py-3 pr-8 ${getProficiencyColor(skill.proficiency)}`}
                >
                  <Text className="text-sm capitalize">{skill.name}</Text>
                </TouchableOpacity>

                {/* Delete button positioned above the ending of skill text */}
                <TouchableOpacity
                  onPress={(e) => {
                    e.stopPropagation(); // Prevent edit modal from opening
                    handleDeleteSkill(skill);
                  }}
                  className="absolute top-0 right-2 bg-red-300 rounded-full w-5 h-5 items-center justify-center    border-white"
                  style={{ elevation: 3 }}
                >
                  <Ionicons name="close" size={12} color="#DC2626" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleAddSkill}
            className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4"
          >
            <Text className="text-gray-500 text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color="#9CA3AF" /> Add your skills to showcase your expertise
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Skills Modal */}
      <SkillsModal
        visible={showSkillsModal}
        onClose={() => setShowSkillsModal(false)}
        onSave={handleSaveSkill}
        editingSkill={editingSkill}
      />
    </>
  );
};

export default SkillsSection;
