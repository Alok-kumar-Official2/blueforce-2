// Job Application Details Modal Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

const JobApplicationDetailsModal = ({
  visible,
  onClose,
  application,
  onWithdraw
}) => {
  const [withdrawing, setWithdrawing] = useState(false);

  if (!application) return null;

  const { job, applied_at, updated_at } = application;

  // Extract current status from the status array
  let status = 'pending';
  if (application.status && Array.isArray(application.status)) {
    // Find the current active status
    if (application.status.find(s => s.is_hired)) {
      status = 'hired';
    } else if (application.status.find(s => s.is_rejected)) {
      status = 'rejected';
    } else if (application.status.find(s => s.is_interviewscheduled)) {
      status = 'interview scheduled';
    } else if (application.status.find(s => s.is_shortlisted)) {
      status = 'shortlisted';
    } else if (application.status.find(s => s.is_reviewed)) {
      status = 'reviewing';
    } else if (application.status.find(s => s.is_applied)) {
      status = 'applied';
    }
  } else if (typeof application.status === 'string') {
    status = application.status;
  }

  const handleWithdraw = () => {
    Alert.alert(
      'Withdraw Application',
      'Are you sure you want to withdraw your application? This action cannot be undone.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Withdraw',
          style: 'destructive',
          onPress: confirmWithdraw,
        },
      ]
    );
  };

  const confirmWithdraw = async () => {
    try {
      setWithdrawing(true);

      console.log('Withdrawing application:', application.id);

      // Close the modal first
      onClose();

      // Call the callback to handle withdrawal (this will use the hook's withdraw function)
      if (onWithdraw) {
        console.log('Calling onWithdraw callback');
        await onWithdraw(application.id);
      }

      // Success message is now handled by the Home tab via Toast

    } catch (error) {
      console.error('Withdraw error:', error);
      Alert.alert(
        'Withdraw Failed',
        error.message || 'Failed to withdraw application. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setWithdrawing(false);
    }
  };

  const getStatusColor = (status) => {
    if (!status || typeof status !== 'string') {
      return 'text-gray-600 bg-gray-100 border-gray-200';
    }

    switch (status.toLowerCase()) {
      case 'applied':
        return 'text-blue-600 bg-blue-100 border-blue-200';
      case 'reviewing':
        return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'shortlisted':
        return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'interview scheduled':
        return 'text-purple-600 bg-purple-100 border-purple-200';
      case 'hired':
      case 'accepted':
        return 'text-green-600 bg-green-100 border-green-200';
      case 'rejected':
        return 'text-red-600 bg-red-100 border-red-200';
      default:
        return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    if (!status || typeof status !== 'string') {
      return 'help-circle';
    }

    switch (status.toLowerCase()) {
      case 'applied':
        return 'checkmark-circle';
      case 'reviewing':
        return 'time';
      case 'shortlisted':
        return 'star';
      case 'interview scheduled':
        return 'people';
      case 'hired':
      case 'accepted':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      default:
        return 'help-circle';
    }
  };

  const formatDate = (dateValue) => {
    try {
      // Handle different date formats
      let dateToFormat;

      if (!dateValue) {
        return 'Unknown date';
      }

      // If it's an object, try to extract date from common properties
      if (typeof dateValue === 'object') {
        dateToFormat = dateValue.date || dateValue.created_at || dateValue.timestamp || dateValue;
      } else {
        dateToFormat = dateValue;
      }

      // Convert to Date object
      const date = new Date(dateToFormat);

      // Check if date is valid
      if (isNaN(date.getTime())) {
        return 'Unknown date';
      }

      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      console.warn('Date formatting error:', error);
      return 'Unknown date';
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
                  {status || 'pending'}
                </Text>
              </View>
            </View>
          </View>

          {/* Job Information */}
          <View className="bg-gray-50 rounded-lg p-4 mb-6">
            <Text className="text-sm font-medium text-gray-500 mb-2">JOB DETAILS</Text>
            <Text className="text-xl font-bold text-gray-900 mb-2">
              {job?.title || 'Unknown Position'}
            </Text>
            <Text className="text-lg text-gray-700 mb-1">
              {job?.company_name || job?.company?.name || 'Unknown Company'}
            </Text>
            <Text className="text-gray-600 mb-2">
              {typeof job?.location === 'string' ? job.location :
               (job?.location?.city || job?.location?.name || 'Unknown Location')}
            </Text>
            {(job?.salary_range || job?.salary) && (
              <Text className="text-green-600 font-semibold">
                {typeof (job?.salary_range || job?.salary) === 'string'
                  ? (job?.salary_range || job?.salary)
                  : `$${job?.salary_range || job?.salary}`}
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

          {/* Withdraw Button - Only show if application can be withdrawn */}
          {(status && typeof status === 'string' && (status.toLowerCase() === 'applied' || status.toLowerCase() === 'reviewing')) && (
            <View className="mb-6">
              <TouchableOpacity
                onPress={handleWithdraw}
                disabled={withdrawing}
                className={`border border-red-300 rounded-lg p-4 flex-row items-center justify-center ${
                  withdrawing ? 'bg-gray-100' : 'bg-red-50'
                }`}
              >
                {withdrawing ? (
                  <>
                    <ActivityIndicator size="small" color="#DC2626" />
                    <Text className="text-red-600 font-medium ml-2">Withdrawing...</Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="close-circle-outline" size={20} color="#DC2626" />
                    <Text className="text-red-600 font-medium ml-2">Withdraw Application</Text>
                  </>
                )}
              </TouchableOpacity>
              <Text className="text-gray-500 text-xs mt-2 text-center">
                You can only withdraw applications that are still being reviewed
              </Text>
            </View>
          )}
        </ScrollView>
      </View>
    </Modal>
  );
};

export default JobApplicationDetailsModal;
