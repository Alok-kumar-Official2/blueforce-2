// Preferences Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
import { usePreferences } from '../../hooks/usePreferences';
import PreferencesModal from './PreferencesModal';

const PreferencesSection = () => {
  const { preferences, loading, error, updatePreferences, refetch } = usePreferences();
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);

  const handleEditPreferences = () => {
    setShowPreferencesModal(true);
  };

  const handleSavePreferences = async (preferencesData) => {
    try {
      console.log('handleSavePreferences called with:', preferencesData);

      const result = await updatePreferences(preferencesData);
      console.log('Save result:', result);

      // Force a refetch to ensure we have the latest data
      if (result.success) {
        console.log('Preferences updated successfully, refreshing data...');
        setTimeout(() => {
          refetch();
        }, 100);
      }

      return result;
    } catch (error) {
      console.error('Error saving preferences:', error);
      return { success: false, error: error.message };
    }
  };

  if (loading) {
    return (
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color={COLORS.primary.black} />
          <Text style={{ color: COLORS.text.secondary }} className="ml-2">Loading preferences...</Text>
        </View>
      </View>
    );
  }

  // Always show preferences section - either with data or as empty state
  // This allows users to add preferences even if none exist yet

  return (
    <>
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
            <Ionicons name="settings-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Job Preferences</Text>
          </View>
          <TouchableOpacity onPress={handleEditPreferences}>
            <Ionicons name="pencil-outline" size={18} color={COLORS.primary.black} />
          </TouchableOpacity>
        </View>

        {error && error !== 'Preferences not found' && (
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

        {preferences ? (
          <View className="space-y-4">
            {/* English Fluency */}
            {preferences.is_fluent_in_english && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">English Fluency:</Text>
                <Text 
                  style={{ 
                    backgroundColor: COLORS.background.secondary, 
                    color: COLORS.text.primary 
                  }} 
                  className="px-3 py-2 rounded text-sm inline-block"
                >
                  Fluent in English
                </Text>
              </View>
            )}

            {/* Preferred Job Roles */}
            {preferences.preferred_job_roles && Array.isArray(preferences.preferred_job_roles) && preferences.preferred_job_roles.length > 0 && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">Preferred Roles:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {preferences.preferred_job_roles.map((role, index) => (
                    <Text 
                      key={index} 
                      style={{ 
                        backgroundColor: COLORS.background.secondary, 
                        color: COLORS.text.primary 
                      }} 
                      className="px-3 py-2 rounded text-sm"
                    >
                      {role}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {/* Preferred Work Modes */}
            {preferences.preferred_work_modes && Array.isArray(preferences.preferred_work_modes) && preferences.preferred_work_modes.length > 0 && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">Work Modes:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {preferences.preferred_work_modes.map((mode, index) => (
                    <Text 
                      key={index} 
                      style={{ 
                        backgroundColor: COLORS.background.secondary, 
                        color: COLORS.text.primary 
                      }} 
                      className="px-3 py-2 rounded text-sm capitalize"
                    >
                      {mode}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {/* Preferred Work Shifts */}
            {preferences.preferred_work_shifts && Array.isArray(preferences.preferred_work_shifts) && preferences.preferred_work_shifts.length > 0 && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">Work Shifts:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {preferences.preferred_work_shifts.map((shift, index) => (
                    <Text 
                      key={index} 
                      style={{ 
                        backgroundColor: COLORS.background.secondary, 
                        color: COLORS.text.primary 
                      }} 
                      className="px-3 py-2 rounded text-sm capitalize"
                    >
                      {shift}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {/* Preferred Employment Types */}
            {preferences.preferred_employment_types && Array.isArray(preferences.preferred_employment_types) && preferences.preferred_employment_types.length > 0 && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">Employment Types:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {preferences.preferred_employment_types.map((type, index) => (
                    <Text 
                      key={index} 
                      style={{ 
                        backgroundColor: COLORS.background.secondary, 
                        color: COLORS.text.primary 
                      }} 
                      className="px-3 py-2 rounded text-sm"
                    >
                      {type}
                    </Text>
                  ))}
                </View>
              </View>
            )}

            {/* Preferred Languages */}
            {preferences.preferred_languages && Array.isArray(preferences.preferred_languages) && preferences.preferred_languages.length > 0 && (
              <View>
                <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mb-2">Languages:</Text>
                <View className="flex-row flex-wrap gap-2">
                  {preferences.preferred_languages.map((lang, index) => (
                    <Text 
                      key={index} 
                      style={{ 
                        backgroundColor: COLORS.background.secondary, 
                        color: COLORS.text.primary 
                      }} 
                      className="px-3 py-2 rounded text-sm"
                    >
                      {lang}
                    </Text>
                  ))}
                </View>
              </View>
            )}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleEditPreferences}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-4"
          >
            <View className="items-center">
              <Ionicons name="settings-outline" size={24} color={COLORS.primary.black} />
              <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium mt-2">Add Job Preferences</Text>
              <Text style={{ color: COLORS.text.secondary }} className="text-xs mt-1 text-center">
                Set your preferences to get better job recommendations
              </Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {/* Preferences Modal */}
      <PreferencesModal
        visible={showPreferencesModal}
        onClose={() => setShowPreferencesModal(false)}
        onSave={handleSavePreferences}
        preferences={preferences}
      />
    </>
  );
};

export default PreferencesSection;
