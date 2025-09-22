import { Feather, Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../constant/colors';
import CertificationsSection from '../../src/components/profile/CertificationsSection';
import EditProfileModal from '../../src/components/profile/EditProfileModal';
import EducationSection from '../../src/components/profile/EducationSection';
import ExperienceSection from '../../src/components/profile/ExperienceSection';
import PersonalDetailsSection from '../../src/components/profile/PersonalDetailsSection';
import PhotoActionsModal from '../../src/components/profile/PhotoActionsModal';
import PhotoViewModal from '../../src/components/profile/PhotoViewModal';
import ProfileCompletionCard from '../../src/components/profile/ProfileCompletionCard';
import SkillsSection from '../../src/components/profile/SkillsSection';
import VerificationSection from '../../src/components/profile/VerificationSection';
import { useAuth } from '../../src/contexts/AuthContext';
import { useJobseekerProfile } from '../../src/hooks/useJobseekerProfile';
import { uploadProfilePhoto, uploadResume } from '../../src/services/api/uploadApi';
import { showImagePickerOptions } from '../../src/utils/fileUpload';

export default function Profile() {
  const { logout, isAuthenticated } = useAuth();
  const { openEditModal } = useLocalSearchParams();
  const { profileData, loading: profileLoading, error, refetch } = useJobseekerProfile();
  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [showPhotoActions, setShowPhotoActions] = useState(false);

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

  // Show error message if there's a backend issue
  if (error && error.includes('Backend issue')) {
    return (
      <ScrollView className="flex-1 bg-white">
        <View className="p-4">
          <View className="bg-orange-100 border border-orange-300 rounded-lg p-4 mb-4">
            <Text className="text-orange-800 font-semibold mb-2">⚠️ Backend Issue Detected</Text>
            <Text className="text-orange-700 text-sm mb-2">
              The server is returning incorrect profile data. Showing basic profile information.
            </Text>
            <Text className="text-orange-600 text-xs">
              Contact support if this issue persists.
            </Text>
          </View>

          {profileData && (
            <View className="bg-gray-50 rounded-lg p-4">
              <Text className="text-lg font-semibold text-gray-800 mb-2">Basic Profile</Text>
              <Text className="text-gray-700">Name: {profileData.name}</Text>
              <Text className="text-gray-700">Email: {profileData.email}</Text>
              {profileData.phone && (
                <Text className="text-gray-700">Phone: {profileData.phone}</Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>
    );
  }

  if (profileLoading || !profileData) {
    return (
      <View className="flex-1 justify-center items-center bg-gray-100">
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
        style={{ backgroundColor: COLORS.background.secondary }}
        className="flex-1 px-4 py-5"
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >

      {/* Profile Card */}
      <View 
        style={{ backgroundColor: COLORS.background.card }}
        className="rounded-xl p-4 shadow-sm mb-5"
      >
        <View className="items-center">
          {/* Simple Profile Photo without completion circle */}
          <View className="relative mb-2">
            <TouchableOpacity onPress={handleViewPhoto}>
              <View 
                style={{ backgroundColor: COLORS.primary.black }}
                className="w-20 h-20 rounded-full items-center justify-center relative"
              >
                {(profileData?.profile_photo_url || profileData?.profilePhotoUrl) ? (
                  <Image
                    source={{ uri: profileData.profile_photo_url || profileData.profilePhotoUrl }}
                    style={{ width: 80, height: 80, borderRadius: 40 }}
                    resizeMode="cover"
                  />
                ) : (
                  <Text 
                    style={{ color: COLORS.text.inverse }}
                    className="text-3xl font-bold"
                  >
                    {profileData.avatar}
                  </Text>
                )}
                
                {/* Camera button overlay */}
                <TouchableOpacity 
                  onPress={handleTakePhoto}
                  className="absolute bottom-0 right-0 w-7 h-7 rounded-full items-center justify-center"
                  style={{ 
                    backgroundColor: COLORS.primary.black, 
                    borderWidth: 2, 
                    borderColor: COLORS.primary.white 
                  }}
                >
                  <Feather name="camera" size={14} color={COLORS.primary.white} />
                </TouchableOpacity>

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
              style={{ 
                backgroundColor: COLORS.background.card,
                borderColor: COLORS.border.light
              }}
              className="absolute bottom-1 right-1 p-1 rounded-full border"
              disabled={uploadingPhoto}
            >
              <Feather name="camera" size={14} color={COLORS.primary.black} />
            </TouchableOpacity>
          </View>
          {/* Name & Title */}
          <Text 
            style={{ color: COLORS.text.primary }} 
            className="text-xl font-semibold"
          >
            {profileData.name}
          </Text>

          {/* Professional Headline */}
          {profileData.headline && profileData.headline.trim() ? (
            <Text 
              style={{ color: COLORS.primary.black }} 
              className="text-lg font-medium mb-2"
            >
              {profileData.headline}
            </Text>
          ) : (
            <TouchableOpacity onPress={() => setShowEditModal(true)}>
              <Text 
                style={{ color: COLORS.text.tertiary }} 
                className="text-sm mb-2 italic"
              >
                + Add professional headline
              </Text>
            </TouchableOpacity>
          )}

          <View className="flex-row items-center mb-2">
            <Text 
              style={{ color: COLORS.primary.black }}
              className="text-xs font-medium"
            >
              👤 Job Seeker
            </Text>
            {profileData.yearsOfExperience && (
              <Text 
                style={{ color: COLORS.text.secondary }}
                className="text-xs ml-2"
              >
                • {profileData.yearsOfExperience} years experience
              </Text>
            )}
          </View>

          {/* Verification Badges */}
          <View className="flex-row flex-wrap justify-center gap-2 my-2">
            <Text 
              style={{
                backgroundColor: (profileData?.verifications?.email || profileData?.is_verified) 
                  ? COLORS.background.secondary 
                  : COLORS.background.secondary,
                color: (profileData?.verifications?.email || profileData?.is_verified) 
                  ? COLORS.accent.success 
                  : COLORS.accent.warning
              }}
              className="px-2 py-1 rounded-full text-xs"
            >
              {(profileData?.verifications?.email || profileData?.is_verified) 
                ? <MaterialIcons name="verified-user" size={16} color={COLORS.accent.success} /> 
                : <MaterialIcons name="pending" size={14} color={COLORS.accent.error} />
              } Email {(profileData?.verifications?.email || profileData?.is_verified) ? 'Verified' : 'Pending'}
            </Text>
            <Text 
              style={{
                backgroundColor: (profileData?.verifications?.phone || profileData?.is_verified) 
                  ? COLORS.background.secondary 
                  : COLORS.background.secondary,
                color: (profileData?.verifications?.phone || profileData?.is_verified) 
                  ? COLORS.accent.success 
                  : COLORS.accent.warning
              }}
              className="px-2 py-1 rounded-full text-xs"
            >
              {(profileData?.verifications?.phone || profileData?.is_verified) 
                ? <MaterialIcons name="verified-user" size={16} color={COLORS.accent.success} /> 
                : <MaterialIcons name="pending" size={14} color={COLORS.accent.error} />
              } Phone {(profileData?.verifications?.phone || profileData?.is_verified) ? 'Verified' : 'Pending'}
            </Text>
            <Text 
              style={{
                backgroundColor: COLORS.background.secondary,
                color: profileData?.verifications?.pan 
                  ? COLORS.accent.success 
                  : COLORS.accent.warning
              }}
              className="px-2 py-1 rounded-full text-xs"
            >
              {profileData?.verifications?.pan 
                ? <MaterialIcons name="verified-user" size={16} color={COLORS.accent.success} /> 
                : <MaterialIcons name="pending" size={14} color={COLORS.accent.error} />
              } PAN {profileData?.verifications?.pan ? 'Verified' : 'Pending'}
            </Text>
            <Text 
              style={{
                backgroundColor: COLORS.background.secondary,
                color: profileData?.verifications?.aadhaar 
                  ? COLORS.accent.success 
                  : COLORS.accent.warning
              }}
              className="px-2 py-1 rounded-full text-xs"
            >
              {profileData?.verifications?.aadhaar 
                ? <MaterialIcons name="verified-user" size={16} color={COLORS.accent.success} /> 
                : <MaterialIcons name="pending" size={14} color={COLORS.accent.error} />
              } Aadhaar {profileData?.verifications?.aadhaar ? 'Verified' : 'Pending'}
            </Text>
          </View>

          {/* Contact Info */}
          <View className="space-y-1 mt-2">
            {/* Current Location - Check multiple possible locations */}
            {(() => {
              // Try different location sources from API response
              const currentLocation = profileData.current_location; // Direct from API
              const permanentAddress = profileData.user?.personalInfo?.permanentAddress;
              const transformedLocation = profileData.location;

              let locationText = '';

              // First priority: current_location from API response
              if (currentLocation?.city && currentLocation?.state) {
                locationText = `${currentLocation.city}, ${currentLocation.state}`;
              } 
              // Second priority: permanent address
              else if (permanentAddress?.city && permanentAddress?.state) {
                locationText = `${permanentAddress.city}, ${permanentAddress.state}`;
              } 
              // Third priority: formatted location
              else if (transformedLocation && transformedLocation !== 'Not specified') {
                locationText = transformedLocation;
              }

              return locationText ? (
                <Text style={{ color: COLORS.text.secondary }} className="text mb-1">
                  <Ionicons name="location-outline" size={18} color={COLORS.text.secondary} /> {locationText}
                </Text>
              ) : null;
            })()}
            {profileData.phone && (
              <Text style={{ color: COLORS.text.secondary }} className="text mb-1">
                <Ionicons name="call-outline" size={18} color={COLORS.text.secondary} /> {profileData.phone}
              </Text>
            )}
            {profileData?.email && (
              <Text style={{ color: COLORS.text.secondary }} className="text mb-1">
                <Ionicons name="mail-outline" size={18} color={COLORS.text.secondary} /> {profileData.email}
              </Text>
            )}          
          </View>

          {/* Buttons */}
          <View className="flex-row justify-between gap-4 mt-4">
            <TouchableOpacity
              style={{ backgroundColor: COLORS.button.primary.bg }}
              className="flex-1 py-2 rounded-xl items-center"
              onPress={handleEditProfile}
            >
              <Text style={{ color: COLORS.button.primary.text }} className="font-semibold">
                Edit Profile
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{ 
                backgroundColor: COLORS.button.secondary.bg,
                borderColor: COLORS.button.secondary.border
              }}
              className="border flex-1 py-2 rounded-xl items-center"
              onPress={handleVerifyIdentity}
            >
              <Text style={{ color: COLORS.button.secondary.text }} className="font-semibold">
                Verify Identity
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Profile Completion Section (moved from around photo) */}
      <ProfileCompletionCard 
        profileData={profileData}
        onSectionPress={(section) => {
          if (section === 'personalDetails') {
            // Handle personal details navigation
          } else if (section === 'editProfile') {
            setShowEditModal(true);
          }
          // Other section navigation can be added here
        }}
      />

      {/* About/Bio Section */}
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="person-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">About</Text>
          </View>
          <TouchableOpacity onPress={() => setShowEditModal(true)}>
            <Ionicons name="pencil-outline" size={18} color={COLORS.primary.black} />
          </TouchableOpacity>
        </View>

        {/* Bio */}
        {profileData.bio && profileData.bio.trim() ? (
          <Text style={{ color: COLORS.text.secondary }} className="text-sm leading-5">{profileData.bio}</Text>
        ) : (
          <TouchableOpacity
            onPress={() => setShowEditModal(true)}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-3"
          >
            <Text style={{ color: COLORS.text.secondary }} className="text-sm text-center">
              <Ionicons name="add-circle-outline" size={16} color={COLORS.text.tertiary} /> Add your bio to tell others about yourself
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Resume Section */}
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="document-text-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Resume</Text>
          </View>
        </View>

        {profileData?.resumeUrl ? (
          <View style={{ borderColor: COLORS.border.light }} className="border rounded-lg p-4">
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
                  <Text style={{ color: COLORS.primary.black }} className="font-medium underline">Resume</Text>
                  <Text style={{ color: COLORS.text.secondary }} className="text-sm mt-1">
                    Tap to view or download
                  </Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row space-x-2">
                <TouchableOpacity
                  onPress={handleResumeUpload}
                  style={{ backgroundColor: COLORS.background.secondary }}
                  className="px-3 py-2 rounded-lg"
                  disabled={uploadingResume}
                >
                  <Text style={{ color: COLORS.text.primary }} className="text-sm font-medium">
                    {uploadingResume ? 'Uploading...' : 'Replace'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleResumeUpload}
            style={{ 
              backgroundColor: 'transparent',
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-6 items-center"
            disabled={uploadingResume}
          >
            {uploadingResume ? (
              <>
                <Text style={{ color: COLORS.primary.black, fontSize: 12 }}>Uploading...</Text>
                <Text style={{ color: COLORS.text.secondary }} className="text-xs mt-1">
                  Please wait while your resume is being uploaded
                </Text>
              </>
            ) : (
              <>
                <Ionicons name="cloud-upload-outline" size={32} color={COLORS.primary.black} />
                <Text style={{ color: COLORS.primary.black }} className="mt-2 text-sm font-medium">
                  Upload Resume
                </Text>
                <Text style={{ color: COLORS.text.secondary }} className="text-xs mt-1">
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

      {/* Verification Section */}
      <VerificationSection/>

      {/* Sign Out */}
      <TouchableOpacity
        style={{ 
          backgroundColor: 'transparent',
          borderColor: COLORS.accent.error 
        }}
        className="border py-3 mb-6 rounded-xl items-center"
        onPress={handleSignOut}
      >
        <View className="flex-row items-center">
          <Feather name="log-out" size={16} color={COLORS.accent.error} />
          <Text style={{ color: COLORS.accent.error }} className="font-semibold ml-2">Sign Out</Text>
        </View>
      </TouchableOpacity>
      </ScrollView>

      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        profileData={profileData}
        onUpdateSuccess={refetch}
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
