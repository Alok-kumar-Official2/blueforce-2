import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import CertificationsSection from '../../src/components/profile/CertificationsSection';
import EditProfileModal from '../../src/components/profile/EditProfileModal';
import EducationSection from '../../src/components/profile/EducationSection';
import ExperienceSection from '../../src/components/profile/ExperienceSection';
import PersonalDetailsSection from '../../src/components/profile/PersonalDetailsSection';
import PhotoActionsModal from '../../src/components/profile/PhotoActionsModal';
import PhotoViewModal from '../../src/components/profile/PhotoViewModal';
import PreferencesSection from '../../src/components/profile/PreferencesSection';
import SkillsSection from '../../src/components/profile/SkillsSection';
import VerificationSection from '../../src/components/profile/VerificationSection';
import { useAuth } from '../../src/contexts/AuthContext';
import { useProfile } from '../../src/hooks/useProfile';
import { uploadProfilePhoto, uploadResume } from '../../src/services/api/uploadApi';
import { showImagePickerOptions } from '../../src/utils/fileUpload';

export default function Profile() {
  const { logout, isAuthenticated } = useAuth();
  const { openEditModal } = useLocalSearchParams();
  const { profileData, loading: profileLoading, error, updateProfile, refetch } = useProfile();
  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showPhotoActions, setShowPhotoActions] = useState(false);

  // Debug logging (remove in production)
  // console.log('Profile Component - isAuthenticated:', isAuthenticated);
  // console.log('Profile Component - profileLoading:', profileLoading);
  // console.log('Profile Component - profileData:', profileData);
  // console.log('Profile Component - error:', error);

  // Debug headline and bio specifically (remove in production)
  // if (profileData) {
  //   console.log('Profile Debug - headline:', profileData.headline);
  //   console.log('Profile Debug - bio:', profileData.bio);
  // }

  // Handle openEditModal parameter from navigation
  useEffect(() => {
    if (openEditModal === 'true') {
      setShowEditModal(true);
    }
  }, [openEditModal]);

  // Handle profile updates
  const handleUpdateProfile = async (updates) => {
    const result = await updateProfile(updates);
    // Don't show alerts here - let the EditProfileModal handle the UI feedback
    return result;
  };

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      console.error('Refresh error:', error);
    } finally {
      setRefreshing(false);
    }
  };

  const handleSignOut = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: async () => {
            try {
              await logout(true); // Show logout messages
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleEditProfile = () => {
    setShowEditModal(true);
  };

  const handleVerifyIdentity = () => {
    // Navigate to identity verification screen
    Alert.alert('Verify Identity', 'Identity verification process coming soon!');
  };




  const handlePhotoUpdate = () => {
    showImagePickerOptions(
      async (image) => {
        try {
          setUploadingPhoto(true);

          // First check if we have a token
          const { getToken } = await import('../../src/utils/secureStore');
          const token = await getToken();

          if (!token) {
            Alert.alert('Authentication Error', 'Please login again to upload photos.');
            return;
          }

          // Upload to your API endpoint
          const result = await uploadProfilePhoto(image);

          // Update profile data smoothly without full refresh
          if (result && (result.profile_photo_url || result.profilePhotoUrl)) {
            // Gentle refresh after a short delay
            setTimeout(() => {
              refetch();
            }, 500);
          } else {
            // Fallback to refresh if no URL in response
            await refetch();
          }

          Alert.alert('Success', 'Profile photo updated successfully!');
        } catch (error) {
          console.error('Error uploading photo:', error);
          Alert.alert('Error', error.message || 'Failed to update profile photo. Please try again.');
        } finally {
          setUploadingPhoto(false);
        }
      },
      { aspect: [1, 1], quality: 0.8 }
    );
  };

  const handleTakePhoto = () => {
    showImagePickerOptions(
      async (image) => {
        try {
          setUploadingPhoto(true);
          const result = await uploadProfilePhoto(image);
          if (result) {
            setTimeout(() => refetch(), 500);
            Alert.alert('Success', 'Profile photo updated successfully!');
          }
        } catch (error) {
          console.error('Error uploading photo:', error);
          Alert.alert('Error', error.message || 'Failed to update profile photo. Please try again.');
        } finally {
          setUploadingPhoto(false);
        }
      },
      { aspect: [1, 1], quality: 0.8, allowsEditing: true, mediaTypes: 'Images' }
    );
  };

  const handleChooseFromLibrary = () => {
    showImagePickerOptions(
      async (image) => {
        try {
          setUploadingPhoto(true);
          const result = await uploadProfilePhoto(image);
          if (result) {
            setTimeout(() => refetch(), 500);
            Alert.alert('Success', 'Profile photo updated successfully!');
          }
        } catch (error) {
          console.error('Error uploading photo:', error);
          Alert.alert('Error', error.message || 'Failed to update profile photo. Please try again.');
        } finally {
          setUploadingPhoto(false);
        }
      },
      { aspect: [1, 1], quality: 0.8, allowsEditing: true, mediaTypes: 'Images' }
    );
  };





  const handleViewPhoto = () => {
    if (profileData?.profile_photo_url || profileData?.profilePhotoUrl) {
      setShowImageModal(true);
    }
  };

  const handleResumeUpload = async () => {
    try {
      setUploadingResume(true);

      const { pickDocument } = await import('../../src/utils/fileUpload');
      const file = await pickDocument('DOCUMENT');

      if (file) {
        // Upload to your API endpoint
        const result = await uploadResume(file);

        // Update profile data smoothly without full refresh
        if (result && (result.resume_url || result.resumeUrl)) {
          // Gentle refresh after a short delay
          setTimeout(() => {
            refetch();
          }, 500);
        } else {
          // Fallback to refresh if no URL in response
          await refetch();
        }

        Alert.alert('Success', 'Resume uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      Alert.alert('Error', error.message || 'Failed to upload resume. Please try again.');
    } finally {
      setUploadingResume(false);
    }
  };
 
  if (!isAuthenticated) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Ionicons name="person-circle-outline" size={64} color="#9CA3AF" />
        <Text className="text-gray-600 mt-4">Please sign in to view your profile</Text>
      </View>
    );
  }

  if (profileLoading || !profileData) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Ionicons name="refresh" size={32} color="#3B82F6" />
        <Text className="text-gray-600 mt-2">Loading profile...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
        <Ionicons name="alert-circle-outline" size={32} color="#EF4444"/>
        <Text className="text-red-600 mt-2">Error loading profile</Text>
        <Text className="text-gray-500 text-sm mt-1">{error}</Text>
      </View>
    );
  }
  return (
    <>
      <ScrollView
        className="flex-1 bg-gray-100 px-4 py-5"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >

      {/* Profile Card */}
      <View className="bg-white rounded-xl p-4 shadow-sm mb-5">
        <View className="items-center">
          {/* Avatar */}
          <View className="relative">
            <TouchableOpacity onPress={handleViewPhoto}>
              <View className="w-20 h-20 rounded-full bg-blue-600 items-center justify-center mb-2 relative">
                {(profileData?.profile_photo_url || profileData?.profilePhotoUrl) ? (
                  <Image
                    source={{ uri: profileData.profile_photo_url || profileData.profilePhotoUrl }}
                    style={{ width: 80, height: 80, borderRadius: 40 }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text className="text-white text-3xl font-bold">{profileData.avatar}</Text>
                )}

                {/* Loading overlay */}
                {uploadingPhoto && (
                  <View style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    borderRadius: 40,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}>
                    <Text style={{ color: 'white', fontSize: 12 }}>Uploading...</Text>
                  </View>
                )}
              </View>
            </TouchableOpacity>

            {/* Camera button */}
            <TouchableOpacity
              onPress={() => setShowPhotoActions(true)}
              className="absolute bottom-1 right-1 bg-white p-1 rounded-full"
              disabled={uploadingPhoto}
            >
              <Feather name="camera" size={14} color="black" />
            </TouchableOpacity>
          </View>
          {/* Name & Title */}
          <Text className="text-xl font-semibold text-gray-900">{profileData.name}</Text>

          {/* Professional Headline */}
          {profileData.headline && profileData.headline.trim() ? (
            <Text className="text-lg text-blue-600 font-medium mb-2">{profileData.headline}</Text>
          ) : (
            <TouchableOpacity onPress={() => setShowEditModal(true)}>
              <Text className="text-sm text-gray-500 mb-2 italic">+ Add professional headline</Text>
            </TouchableOpacity>
          )}
          <View className="flex-row items-center mb-2">
            <Text className="text-xs text-blue-600 font-medium">
              👤 Job Seeker
            </Text>
            {profileData.yearsOfExperience && (
              <Text className="text-xs text-gray-500 ml-2">
                • {profileData.yearsOfExperience} years experience
              </Text>
            )}
          </View>

          {/* Verification Badges */}
          <View className="flex-row flex-wrap justify-center gap-2 my-2">
            <Text className={`px-2 py-1 rounded-full text-xs ${
              profileData.verifications.email
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>
              {profileData.verifications.email ? <MaterialIcons name="verified-user" size={16} color="light-green" /> : <MaterialIcons name="pending" size={14} color=" red" />} Email {profileData.verifications.email ? 'Verified' : 'Pending'}
            </Text>
            <Text className={`px-2 py-1 rounded-full text-xs ${
              profileData.verifications.phone
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>
              {profileData.verifications.phone ? <MaterialIcons name="verified-user" size={16} color="light-green" /> : <MaterialIcons name="pending" size={14} color=" red" />} Phone {profileData.verifications.phone ? 'Verified' : 'Pending'}
            </Text>
            <Text className={`px-2 py-1 rounded-full text-xs ${
              profileData.verifications.pan
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>
              {profileData.verifications.pan ? <MaterialIcons name="verified-user" size={16} color="light-green" /> : <MaterialIcons name="pending" size={14} color=" red" />} PAN {profileData.verifications.pan ? 'Verified' : 'Pending'}
            </Text>
            <Text className={`px-2 py-1 rounded-full text-xs ${
              profileData.verifications.aadhaar
                ? 'bg-green-100 text-green-700'
                : 'bg-orange-100 text-orange-700'
            }`}>
              {profileData.verifications.aadhaar ? <MaterialIcons name="verified-user" size={16} color="light-green" /> : <MaterialIcons name="pending" size={14} color=" red" />} Aadhaar {profileData.verifications.aadhaar ? 'Verified' : 'Pending'}
            </Text>
          </View>

          {/* Contact Info */}
          <View className="space-y-1 mt-2">
            {/* Current Location - Check multiple possible locations */}
            {(() => {
              // Try different location sources from API response
              const currentLocation = profileData.user?.personalInfo?.currentLocation;
              const permanentAddress = profileData.user?.personalInfo?.permanentAddress;
              const transformedLocation = profileData.location;

              let locationText = '';

              if (currentLocation?.city && currentLocation?.state) {
                locationText = `${currentLocation.city}, ${currentLocation.state}`;
              } else if (permanentAddress?.city && permanentAddress?.state) {
                locationText = `${permanentAddress.city}, ${permanentAddress.state}`;
              } else if (transformedLocation && transformedLocation !== 'Not specified') {
                locationText = transformedLocation;
              }

              return locationText ? (
                <Text className="text text-gray-700 mb-1">
                  <Ionicons name="location-outline" size={18} /> {locationText}
                </Text>
              ) : null;
            })()}
            {profileData.phone && (
              <Text className="text text-gray-700 mb-1">
                <Ionicons name="call-outline" size={18} /> {profileData.phone}
              </Text>
            )}
            <Text className="text text-gray-700 mb-1">
              <Ionicons name="mail-outline" size={18} /> {profileData.email}
            </Text>
          
            
          </View>

          {/* Buttons */}
          <View className="flex-row justify-between gap-4 mt-4">
            <TouchableOpacity
              className="bg-blue-600 flex-1 py-2 rounded-xl items-center"
              onPress={handleEditProfile}
            >
              <Text className="text-white font-semibold">Edit Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity
              className="border border-gray-300 flex-1 py-2 rounded-xl items-center"
              onPress={handleVerifyIdentity}
            >
              <Text className="text-gray-700 font-semibold">Verify Identity</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>


      {/* About/Bio Section */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="person-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">About</Text>
          </View>
          <TouchableOpacity onPress={() => setShowEditModal(true)}>
            <Ionicons name="pencil-outline" size={18} color="#3B82F6" />
          </TouchableOpacity>
        </View>

        {/* Bio */}
        {profileData.bio && profileData.bio.trim() ? (
          <Text className="text-gray-700 text-sm leading-5">{profileData.bio}</Text>
        ) : (
          <TouchableOpacity
            onPress={() => setShowEditModal(true)}
            className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-3"
          >
            <Text className="text-gray-500 text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color="#9CA3AF" /> Add your bio to tell others about yourself
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Resume Section */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="document-text-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">Resume</Text>
          </View>
        </View>

        {profileData?.resumeUrl ? (
          <View className="border border-gray-200 rounded-lg p-4">
            <View className="flex-row items-center justify-between">
              <View className="flex-1">
                <TouchableOpacity
                  onPress={() => {
                    // Open resume URL for viewing/downloading
                    const { Linking } = require('react-native');
                    Linking.openURL(profileData.resumeUrl).catch(err => {
                      console.error('Error opening resume:', err);
                      Alert.alert('Error', 'Unable to open resume. Please try again.');
                    });
                  }}
                >
                  <Text className="font-medium text-blue-600 underline">Resume</Text>
                  <Text className="text-sm text-gray-500 mt-1">
                    Tap to view or download
                  </Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row space-x-2">
                <TouchableOpacity
                  onPress={handleResumeUpload}
                  className="bg-gray-100 px-3 py-2 rounded-lg"
                  disabled={uploadingResume}
                >
                  <Text className="text-gray-700 text-sm font-medium">
                    {uploadingResume ? 'Uploading...' : 'Replace'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleResumeUpload}
            className="border border-dashed border-gray-300 rounded-lg p-6 items-center"
            disabled={uploadingResume}
          >
            {uploadingResume ? (
              <>
                <Text style={{ color: '#3B82F6', fontSize: 12 }}>Uploading...</Text>
                <Text className="text-xs text-gray-500 mt-1">
                  Please wait while your resume is being uploaded
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={32} color="#3B82F6" />
                <Text className="mt-2 text-sm font-medium text-blue-600">
                  Upload Resume
                </Text>
                <Text className="text-xs text-gray-500 mt-1">
                  PDF, DOC, DOCX up to 10MB
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      {/* Personal Details */}
      <PersonalDetailsSection
        profileData={profileData}
        onRefresh={refetch}
      />

      {/* Skills */}
      <SkillsSection />

      {/* Experience */}
      <ExperienceSection />

      {/* Education */}
      <EducationSection />

      {/* Certificates */}
      <CertificationsSection />

      {/* Job Preferences */}
      <PreferencesSection />

      <VerificationSection/>

      {/* Profile Stats */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center mb-3">
          <Ionicons name="stats-chart-outline" size={18} color="#4B5563" />
          <Text className="ml-2 font-semibold text-gray-800">Profile Stats</Text>
        </View>
        <View className="flex-row justify-between">
          <View className="items-center">
            <Text className="text-2xl font-bold text-blue-600">{profileData.stats?.profileCompletion || 85}%</Text>
            <Text className="text-xs text-gray-600">Profile Complete</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-green-600">{profileData.stats?.applications || 0}</Text>
            <Text className="text-xs text-gray-600">Applications</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-purple-600">{profileData.stats?.interviews || 0}</Text>
            <Text className="text-xs text-gray-600">Interviews</Text>
          </View>
          <View className="items-center">
            <Text className="text-2xl font-bold text-orange-600">{profileData.stats?.profileViews || 0}</Text>
            <Text className="text-xs text-gray-600">Profile Views</Text>
          </View>
        </View>
      </View>

      {/* Sign Out */}
      <TouchableOpacity
        className="border border-red-400 bg-red-50 py-3 mb-3 rounded-xl items-center"
        onPress={handleSignOut}
      >
        <View className="flex-row items-center">
          <Feather name="log-out" size={16} color="#DC2626" />
          <Text className="text-red-600 font-semibold ml-2 ">Sign Out</Text>
        </View>
      </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        profileData={profileData}
      />

      {/* Photo Actions Modal */}
      <PhotoActionsModal
        visible={showPhotoActions}
        onClose={() => setShowPhotoActions(false)}
        onTakePhoto={handleTakePhoto}
        onChooseFromLibrary={handleChooseFromLibrary}
        onViewPhoto={handleViewPhoto}
        hasPhoto={!!(profileData?.profile_photo_url || profileData?.profilePhotoUrl)}
      />

      {/* Image Preview Modal */}
      <PhotoViewModal
        visible={showImageModal}
        onClose={() => setShowImageModal(false)}
        imageUri={profileData?.profile_photo_url || profileData?.profilePhotoUrl}
        onReplacePhoto={handlePhotoUpdate}
        showActions={true}
      />
      
    </>
  );
}
