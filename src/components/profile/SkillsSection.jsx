// Skills Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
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
      let result;

      if (skillId) {
        // Update existing skill
        result = await updateSkill(skillId, skillData);
      } else {
        // Add new skill
        result = await addSkill(skillData);
      }

      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getProficiencyColor = (proficiency) => {
    switch (proficiency?.toLowerCase()) {
      case 'beginner':
        return { bg: COLORS.background.secondary, text: COLORS.accent.warning };
      case 'intermediate':
        return { bg: COLORS.background.secondary, text: COLORS.primary.black };
      case 'advanced':
        return { bg: COLORS.background.secondary, text: COLORS.accent.success };
      case 'expert':
        return { bg: COLORS.background.secondary, text: COLORS.primary.black };
      default:
        return { bg: COLORS.background.secondary, text: COLORS.text.secondary };
    }
  };

  if (loading) {
    return (
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color={COLORS.primary.black} />
          <Text style={{ color: COLORS.text.secondary }} className="ml-2">Loading skills...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="hammer-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Skills</Text>
          </View>
          <TouchableOpacity onPress={handleAddSkill}>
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

        {skills.length > 0 ? (
          <View className="flex-row flex-wrap gap-4">
            {skills.map((skill, index) => {
              const proficiencyStyle = getProficiencyColor(skill.proficiency);
              return (
                <View key={skill.id || `skill-${index}`} className="relative">
                  <TouchableOpacity
                    onPress={() => handleEditSkill(skill)}
                    style={{ 
                      backgroundColor: proficiencyStyle.bg,
                      borderColor: COLORS.border.light
                    }}
                    className="rounded-full px-4 py-3 pr-8 border"
                  >
                    <Text 
                      style={{ color: proficiencyStyle.text }} 
                      className="text-sm capitalize"
                    >
                      {skill.name}
                    </Text>
                  </TouchableOpacity>

                  {/* Delete button positioned above the ending of skill text */}
                  <TouchableOpacity
                    onPress={(e) => {
                      e.stopPropagation(); // Prevent edit modal from opening
                      handleDeleteSkill(skill);
                    }}
                    style={{ 
                      backgroundColor: COLORS.background.secondary,
                      borderColor: COLORS.border.light,
                      elevation: 3
                    }}
                    className="absolute top-0 right-2 rounded-full w-5 h-5 items-center justify-center border"
                  >
                    <Ionicons name="close" size={12} color={COLORS.accent.error} />
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleAddSkill}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-4"
          >
            <Text style={{ color: COLORS.text.secondary }} className="text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color={COLORS.text.tertiary} /> Add your skills to showcase your expertise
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
