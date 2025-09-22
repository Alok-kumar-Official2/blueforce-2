// Professional Profile Completion Card Component
import { Ionicons } from '@expo/vector-icons';
import { Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { COLORS } from '../../../constant/colors';
import { getCompletionStatus, getProfileCompletionSuggestions } from '../../utils/profileCompletion';

const ProfileCompletionCard = ({ profileData, onSectionPress, compact = false }) => {
  const completionData = getProfileCompletionSuggestions(profileData);
  const status = getCompletionStatus(completionData.completionPercentage);
  
  const sectionIcons = {
    personal: 'person-outline',
    professional: 'briefcase-outline',
    skills: 'bulb-outline',
    experience: 'time-outline',
    education: 'school-outline',
    certifications: 'certificate-outline'
  };

  const getSectionAction = (section) => {
    const sectionActions = {
      personal: () => onSectionPress?.('personalDetails'),
      professional: () => onSectionPress?.('editProfile'),
      skills: () => onSectionPress?.('skills'),
      experience: () => onSectionPress?.('experience'),
      education: () => onSectionPress?.('education'),
      certifications: () => onSectionPress?.('certifications')
    };
    return sectionActions[section] || (() => {});
  };

  // Compact circular progress that surrounds user photo
  if (compact) {
    const radius = 46; // Increased to better surround 80px photo (40px radius + 6px margin)
    const strokeWidth = 3;
    const normalizedRadius = radius - strokeWidth * 2;
    const circumference = normalizedRadius * 2 * Math.PI;
    const strokeDasharray = `${circumference} ${circumference}`;
    const strokeDashoffset = circumference - (completionData.completionPercentage / 100) * circumference;

    const getProgressColor = () => {
      if (completionData.completionPercentage >= 80) return COLORS.accent.success;
      if (completionData.completionPercentage >= 50) return COLORS.accent.warning;
      return COLORS.accent.error;
    };

    return (
      <View className="relative">
        <Svg 
          width={radius * 2} 
          height={radius * 2}
          style={{ 
            position: 'absolute', 
            top: -6, 
            left: -6, 
            zIndex: 1 
          }}
        >
          {/* Background circle */}
          <Circle
            stroke={COLORS.border.light}
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          {/* Progress circle */}
          <Circle
            stroke={getProgressColor()}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            style={{ strokeDashoffset }}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            transform={`rotate(-90 ${radius} ${radius})`}
          />
        </Svg>
        
        {/* Completion percentage badge */}
        <View 
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full items-center justify-center"
          style={{ 
            backgroundColor: getProgressColor(),
            zIndex: 2
          }}
        >
          <Text style={{ color: COLORS.primary.white }} className="text-xs font-bold">
            {completionData.completionPercentage}%
          </Text>
        </View>
      </View>
    );
  }

  if (completionData.completionPercentage >= 95) {
    // Minimal display for highly complete profiles
    return (
      <View 
        style={{ 
          backgroundColor: COLORS.background.card,
          borderColor: COLORS.border.light,
        }}
        className="rounded-xl p-4 mb-4 border"
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-1">
            <View className="flex-row items-center mb-1">
              <Ionicons name="checkmark-circle" size={20} color={COLORS.accent.success} />
              <Text style={{ color: COLORS.text.primary }} className="text-lg font-semibold ml-2">
                Profile Complete
              </Text>
            </View>
            <Text style={{ color: COLORS.text.secondary }} className="text-sm">
              {status.message}
            </Text>
          </View>
          <View className="flex-row items-center">
            <Text 
              style={{ color: COLORS.accent.success }} 
              className="text-2xl font-bold"
            >
              {completionData.completionPercentage}%
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View className={`rounded-xl p-4 mb-4 border ${status.bgColor} ${status.borderColor}`}>
      {/* Header */}
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-1">
          <Text className="text-lg font-semibold text-gray-800">Profile Completion</Text>
          <Text className={`text-sm ${status.color}`}>{status.message}</Text>
        </View>
        <View className="flex-row items-center">
          <Text className="text-2xl font-bold text-blue-600">{completionData.completionPercentage}%</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View className="mb-4">
        <View className="bg-gray-200 rounded-full h-2">
          <View 
            className="bg-blue-500 rounded-full h-2 transition-all duration-300"
            style={{ width: `${completionData.completionPercentage}%` }}
          />
        </View>
      </View>

      {/* Missing Essential Fields */}
      {completionData.missingFields.length > 0 && (
        <View className="mb-3">
          <Text className="text-sm font-medium text-gray-700 mb-2">Required to complete:</Text>
          <View className="space-y-1">
            {completionData.missingFields.slice(0, 3).map((field, index) => (
              <TouchableOpacity
                key={index}
                onPress={getSectionAction(field.section)}
                className="flex-row items-center py-2 px-3 bg-white rounded-lg border border-gray-100"
              >
                <Ionicons 
                  name={sectionIcons[field.section] || 'add-circle-outline'} 
                  size={16} 
                  color="#6B7280" 
                />
                <Text className="text-sm text-gray-700 ml-2 flex-1">{field.description}</Text>
                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Optional Improvements - Show only if no critical missing fields */}
      {completionData.missingFields.length === 0 && completionData.optionalFields.length > 0 && (
        <View>
          <Text className="text-sm font-medium text-gray-700 mb-2">Enhance your profile:</Text>
          <View className="space-y-1">
            {completionData.optionalFields.slice(0, 2).map((field, index) => (
              <TouchableOpacity
                key={index}
                onPress={getSectionAction(field.section)}
                className="flex-row items-center py-2 px-3 bg-white rounded-lg border border-gray-100"
              >
                <Ionicons 
                  name={sectionIcons[field.section] || 'add-circle-outline'} 
                  size={16} 
                  color="#9CA3AF" 
                />
                <Text className="text-sm text-gray-600 ml-2 flex-1">{field.description}</Text>
                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Current Suggestion */}
      {completionData.suggestions.length > 0 && (
        <View className="mt-3 pt-3 border-t border-gray-100">
          <View className="flex-row items-center">
            <Ionicons 
              name="lightbulb-outline" 
              size={16} 
              color="#F59E0B" 
            />
            <Text className="text-sm text-gray-600 ml-2 flex-1">
              {completionData.suggestions[0].action}
            </Text>
          </View>
        </View>
      )}
    </View>
  );
};

export default ProfileCompletionCard;