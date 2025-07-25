// Job Application Details Modal Component
import { Ionicons } from '@expo/vector-icons';
import { Linking } from 'react-native';
import {
  Modal,
  ScrollView,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const JobApplicationDetailsModal = ({ 
  visible, 
  onClose, 
  application 
}) => {
  if (!application) return null;

  const { job, status, applied_at, updated_at, resume } = application;

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'reviewing':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'interviewed':
        return 'text-purple-600 bg-purple-100 border-purple-200';
      case 'accepted':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'rejected':
        return 'text-red-600 bg-red-100 border-red-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied':
        return 'checkmark-circle';
      case 'reviewing':
        return 'time';
      case 'interviewed':
        return 'people';
      case 'accepted':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return 'Unknown date';
    }
  };

  const handleResumePress = async () => {
    if (resume?.url) {
      try {
        await Linking.openURL(resume.url);
      } catch (error) {
        console.error('Error opening resume:', error);
      }
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-white">
        {/* Header */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="arrow-back" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">Application Details</Text>
          <View style={{ width: 24 }} />
        </View>

        <ScrollView className="flex-1 p-4">
          {/* Status Section */}
          <View className="mb-6">
            <View className={`border rounded-lg p-4 ${getStatusColor(status)}`}>
              <View className="flex-row items-center justify-center">
                <Ionicons 
                  name={getStatusIcon(status)} 
                  size={24} 
                  color={status === 'applied' ? '#2563EB' : 
                         status === 'reviewing' ? '#D97706' :
                         status === 'interviewed' ? '#7C3AED' :
                         status === 'accepted' ? '#059669' :
                         status === 'rejected' ? '#DC2626' : '#6B7280'} 
                />
                <Text className="text-lg font-semibold ml-2 capitalize">
                  {status}
                </Text>
              </View>
            </View>
          </View>

          {/* Job Information */}
          <View className="bg-gray-50 rounded-lg p-4 mb-6">
            <Text className="text-sm font-medium text-gray-500 mb-2">JOB DETAILS</Text>
            <Text className="text-xl font-bold text-gray-900 mb-2">{job.title}</Text>
            <Text className="text-lg text-gray-700 mb-1">{job.company_name}</Text>
            <Text className="text-gray-600 mb-2">{job.location}</Text>
            {job.salary_range && (
              <Text className="text-green-600 font-semibold">
                ${job.salary_range}
              </Text>
            )}
          </View>

          {/* Application Timeline */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-500 mb-3">APPLICATION TIMELINE</Text>
            
            <View className="space-y-3">
              <View className="flex-row items-center">
                <View className="w-3 h-3 bg-blue-600 rounded-full mr-3" />
                <View className="flex-1">
                  <Text className="font-medium text-gray-900">Application Submitted</Text>
                  <Text className="text-gray-500 text-sm">{formatDate(applied_at)}</Text>
                </View>
              </View>
              
              {updated_at && updated_at !== applied_at && (
                <View className="flex-row items-center">
                  <View className="w-3 h-3 bg-gray-400 rounded-full mr-3" />
                  <View className="flex-1">
                    <Text className="font-medium text-gray-900">Status Updated</Text>
                    <Text className="text-gray-500 text-sm">{formatDate(updated_at)}</Text>
                  </View>
                </View>
              )}
            </View>
          </View>

          {/* Resume Section */}
          {resume && (
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-500 mb-3">SUBMITTED RESUME</Text>
              <TouchableOpacity
                onPress={handleResumePress}
                className="border border-gray-300 rounded-lg p-4 flex-row items-center justify-between"
              >
                <View className="flex-row items-center flex-1">
                  <Ionicons name="document-text" size={24} color="#3B82F6" />
                  <View className="ml-3 flex-1">
                    <Text className="font-medium text-gray-900">Resume</Text>
                    <Text className="text-gray-500 text-sm">Tap to view</Text>
                  </View>
                </View>
                <Ionicons name="open-outline" size={20} color="#6B7280" />
              </TouchableOpacity>
            </View>
          )}

          {/* Cover Letter Section */}
          {application.cover_letter && (
            <View className="mb-6">
              <Text className="text-sm font-medium text-gray-500 mb-3">COVER LETTER</Text>
              <View className="border border-gray-300 rounded-lg p-4">
                <Text className="text-gray-900 leading-6">
                  {application.cover_letter}
                </Text>
              </View>
            </View>
          )}

          {/* Application ID */}
          <View className="mb-6">
            <Text className="text-sm font-medium text-gray-500 mb-2">APPLICATION ID</Text>
            <Text className="text-gray-700 font-mono text-sm">{application.id}</Text>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
};

export default JobApplicationDetailsModal;
