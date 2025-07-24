// Resume Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';

const ResumeSection = ({ profileData, onResumeUpdate }) => {
  const [uploading, setUploading] = useState(false);
  // Use resumeUrl from your API response
  const [resume, setResume] = useState(
    profileData?.resumeUrl ? {
      name: 'Resume.pdf',
      url: profileData.resumeUrl,
      uploadedAt: new Date().toISOString()
    } : null
  );

  const handleUploadResume = async () => {
    try {
      setUploading(true);
      const file = await pickDocument('DOCUMENT');

      if (file) {
        // Upload to your API endpoint
        const result = await uploadResume(file);

        // Update local state with the new resume URL
        const uploadedResume = {
          name: file.name,
          url: result.resumeUrl || result.url,
          uploadedAt: new Date().toISOString(),
        };

        setResume(uploadedResume);

        // Call the parent callback to refresh profile data
        if (onResumeUpdate) {
          await onResumeUpdate(result);
        }

        Alert.alert('Success', 'Resume uploaded successfully!');
      }
    } catch (error) {
      console.error('Error uploading resume:', error);
      Alert.alert('Error', error.message || 'Failed to upload resume. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteResume = () => {
    Alert.alert(
      'Delete Resume',
      'Are you sure you want to delete your resume?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setResume(null);
            if (onResumeUpdate) {
              await onResumeUpdate(null);
            }
            Alert.alert('Success', 'Resume deleted successfully!');
          },
        },
      ]
    );
  };

  const handleViewResume = () => {
    if (resume) {
      Alert.alert('View Resume', 'Resume viewing functionality will be available soon!');
    }
  };

  return (
    <View className="bg-white rounded-xl p-4 mb-4">
      <View className="flex-row items-center justify-between mb-3">
        <View className="flex-row items-center">
          <Ionicons name="document-text-outline" size={18} color="#4B5563" />
          <Text className="ml-2 font-semibold text-gray-800">Resume</Text>
        </View>
        {resume && (
          <TouchableOpacity onPress={handleDeleteResume}>
            <Ionicons name="trash-outline" size={18} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>

      {resume ? (
        <View className="border border-gray-200 rounded-lg p-4">
          <View className="flex-row items-center justify-between">
            <View className="flex-1">
              <Text className="font-medium text-gray-900">{resume.name}</Text>
              <Text className="text-sm text-gray-500 mt-1">
                {resume.size ? `${(resume.size / 1024 / 1024).toFixed(2)} MB` : 'Unknown size'} • Uploaded {new Date(resume.uploadedAt).toLocaleDateString()}
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleViewResume}
              className="ml-3 bg-blue-100 px-3 py-2 rounded-lg"
            >
              <Text className="text-blue-700 text-sm font-medium">View</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity
          onPress={handleUploadResume}
          disabled={uploading}
          className="border border-dashed border-gray-300 rounded-lg p-6 items-center"
        >
          <Ionicons
            name="cloud-upload-outline"
            size={32}
            color={uploading ? "#9CA3AF" : "#3B82F6"}
          />
          <Text className={`mt-2 text-sm font-medium ${uploading ? 'text-gray-500' : 'text-blue-600'}`}>
            {uploading ? 'Uploading...' : 'Upload Resume'}
          </Text>
          <Text className="text-xs text-gray-500 mt-1">
            PDF, DOC, DOCX up to 10MB
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default ResumeSection;
