// Personal Details Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import PersonalDetailsModal from './PersonalDetailsModal';

const PersonalDetailsSection = ({ profileData, onRefresh }) => {
  const [showPersonalDetailsModal, setShowPersonalDetailsModal] = useState(false);

  const handleEditPersonalDetails = () => {
    setShowPersonalDetailsModal(true);
  };

  const handleCloseModal = () => {
    setShowPersonalDetailsModal(false);
    // Refresh profile data after closing modal
    if (onRefresh) {
      onRefresh();
    }
  };

  return (
    <>
      {/* Personal Details Section - Matching other sections design */}
      <View className="bg-white rounded-xl p-4 mb-4">
        {/* Header */}
        <View className="flex-row items-center justify-between mb-4">
          <Text className="text-lg font-semibold text-gray-800">Personal Details</Text>
          <TouchableOpacity
            onPress={handleEditPersonalDetails}
            className="items-center justify-center p-2"
          >
            <Ionicons name="pencil-outline" size={18} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View className="space-y-3">
          {/* Name */}
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-700 text-sm font-medium">Full Name:</Text>
            <Text className="text-gray-600 font-medium flex-1 ml-2">
              {profileData?.name || 'Not specified'}
            </Text>
          </View>

          {/* Gender */}
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-700 text-sm font-medium">Gender:</Text>
            <Text className="text-gray-600 font-medium flex-1 ml-2 capitalize">
              {profileData?.gender || 'Not specified'}
            </Text>
          </View>

          {/* Date of Birth */}
          <View className="flex-row items-center justify-between">
            <Text className="text-gray-700 text-sm font-medium">Date of Birth:</Text>
            <Text className="text-gray-600 font-medium flex-1 ml-2">
              {profileData?.dateOfBirth
                ? new Date(profileData.dateOfBirth).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })
                : 'Not specified'}
            </Text>
          </View>

          {/* Languages Known */}
          <View className="mt-1">
            <Text className="text-gray-700 text-sm font-medium mb-2">Languages Known:</Text>
            {profileData?.languagesKnown && Array.isArray(profileData.languagesKnown) && profileData.languagesKnown.length > 0 ? (
              <View className="flex-row flex-wrap">
                {profileData.languagesKnown.map((language, index) => (
                  <View key={index} className="bg-blue-50 rounded-full px-3 py-1 mr-2 mb-1">
                    <Text className="text-xs text-blue-700 font-medium">{language}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <Text className="text-gray-600 font-medium">Not specified</Text>
            )}
          </View>

          {/* Permanent Address */}
          <View className="mt-1">
            <Text className="text-gray-700 text-sm font-medium mb-2">Permanent Address:</Text>
            <Text className="text-gray-600 font-medium">
              {profileData?.permanentAddress ? [
                profileData.permanentAddress.addressLine1,
                profileData.permanentAddress.addressLine2,
                profileData.permanentAddress.city,
                profileData.permanentAddress.state,
                profileData.permanentAddress.zipCode,
                profileData.permanentAddress.country
              ].filter(Boolean).join(', ') || 'Not specified' : 'Not specified'}
            </Text>
          </View>
        </View>
      </View>

      {/* Personal Details Modal */}
      <PersonalDetailsModal
        visible={showPersonalDetailsModal}
        onClose={handleCloseModal}
        profileData={profileData}
        onUpdateSuccess={onRefresh}
      />
    </>
  );
};

export default PersonalDetailsSection;
