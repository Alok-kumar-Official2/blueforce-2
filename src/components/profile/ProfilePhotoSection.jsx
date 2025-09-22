// Profile Photo Section Component
import { Feather, Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Image, Text, TouchableOpacity, View } from 'react-native';
import { uploadProfilePhoto } from '../../services/api/uploadApi';
import { showImagePickerOptions } from '../../utils/fileUpload';

const ProfilePhotoSection = ({ profileData, onPhotoUpdate }) => {
  const [uploading, setUploading] = useState(false);
  // Use profile_photo_url from your API response
  const [profilePhoto, setProfilePhoto] = useState(profileData?.profile_photo_url || null);

  const handleUpdatePhoto = () => {
    showImagePickerOptions(
      async (image) => {
        try {
          setUploading(true);

          // Upload to your API endpoint
          const result = await uploadProfilePhoto(image);

          // Update local state with the new photo URL
          setProfilePhoto(result.profile_photo_url || result.url);

          // Call parent callback to refresh profile data
          if (onPhotoUpdate) {
            await onPhotoUpdate(result);
          }

          Alert.alert('Success', 'Profile photo updated successfully!');
        } catch (error) {
          console.error('Error uploading photo:', error);
          Alert.alert('Error', error.message || 'Failed to update profile photo. Please try again.');
        } finally {
          setUploading(false);
        }
      },
      { aspect: [1, 1], quality: 0.8 }
    );
  };

  const handleRemovePhoto = () => {
    Alert.alert(
      'Remove Photo',
      'Are you sure you want to remove your profile photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            setProfilePhoto(null);
            if (onPhotoUpdate) {
              await onPhotoUpdate(null);
            }
            Alert.alert('Success', 'Profile photo removed successfully!');
          },
        },
      ]
    );
  };

  const getAvatarContent = () => {
    // Check for Supabase signed URL or local URI
    const imageUri = profilePhoto || profileData?.profile_photo_url;

    if (imageUri) {
      return (
        <Image
          source={{ uri: imageUri }}
          style={{ width: 80, height: 80, borderRadius: 40 }}
          resizeMode="cover"
        />
      );
    }

    // Fallback to initials
    return (
      <View className="w-20 h-20 rounded-full bg-blue-600 items-center justify-center">
        <Text className="text-white text-3xl font-bold">
          {profileData?.avatar || profileData?.name?.charAt(0)?.toUpperCase() || 'U'}
        </Text>
      </View>
    );
  };

  return (
    <View className="items-center mb-4">
      <View className="relative">
        {getAvatarContent()}

        {/* Camera/Edit Button */}
        <TouchableOpacity
          onPress={handleUpdatePhoto}
          disabled={uploading}
          className="absolute bottom-0 right-0 bg-white p-2 rounded-full shadow-md border border-gray-200"
        >
          <Feather
            name="camera"
            size={16}
            color={uploading ? "#9CA3AF" : "#374151"}
          />
        </TouchableOpacity>

        {/* Remove Photo Button (only show if photo exists) */}
        {profilePhoto && (
          <TouchableOpacity
            onPress={handleRemovePhoto}
            className="absolute -top-2 -right-2 bg-red-500 p-1 rounded-full"
          >
            <Ionicons name="close" size={12} color="white" />
          </TouchableOpacity>
        )}
      </View>

      {uploading && (
        <Text className="text-sm text-gray-500 mt-2">Uploading...</Text>
      )}

      <TouchableOpacity onPress={handleUpdatePhoto} className="mt-2">
        <Text className="text-blue-600 text-sm font-medium">
          {profilePhoto ? 'Change Photo' : 'Add Photo'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfilePhotoSection;
