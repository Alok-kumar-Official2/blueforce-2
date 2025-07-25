// Applied Jobs Modal Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const AppliedJobsModal = ({ 
  visible, 
  onClose, 
  appliedJobs,
  loading,
  refreshing,
  onRefresh,
  onLoadMore,
  hasMore,
  onJobPress
}) => {
  const [selectedJob, setSelectedJob] = useState(null);

  const handleJobPress = (application) => {
    setSelectedJob(application);
    if (onJobPress) {
      onJobPress(application);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied':
        return 'text-blue-600 bg-blue-100';
      case 'reviewing':
        return 'text-yellow-600 bg-yellow-100';
      case 'interviewed':
        return 'text-purple-600 bg-purple-100';
      case 'accepted':
        return 'text-green-600 bg-green-100';
      case 'rejected':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch {
      return 'Unknown date';
    }
  };

  const renderJobItem = ({ item }) => (
    <TouchableOpacity
      onPress={() => handleJobPress(item)}
      className="bg-white border border-gray-200 rounded-lg p-4 mb-3"
    >
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1 mr-3">
          <Text className="text-lg font-semibold text-gray-900 mb-1">
            {item.job.title}
          </Text>
          <Text className="text-gray-600 mb-1">{item.job.company_name}</Text>
          <Text className="text-gray-500 text-sm">{item.job.location}</Text>
        </View>
        <View className={`px-2 py-1 rounded-full ${getStatusColor(item.status)}`}>
          <Text className="text-xs font-medium capitalize">{item.status}</Text>
        </View>
      </View>

      {item.job.salary_range && (
        <Text className="text-green-600 font-medium mb-2">
          ${item.job.salary_range}
        </Text>
      )}

      <View className="flex-row justify-between items-center">
        <Text className="text-gray-500 text-sm">
          Applied: {formatDate(item.applied_at)}
        </Text>
        <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
      </View>
    </TouchableOpacity>
  );

  const renderFooter = () => {
    if (!hasMore) return null;
    
    return (
      <View className="py-4">
        <TouchableOpacity
          onPress={onLoadMore}
          className="bg-blue-600 py-3 px-6 rounded-lg items-center"
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text className="text-white font-medium">Load More</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmpty = () => (
    <View className="flex-1 justify-center items-center py-12">
      <Ionicons name="briefcase-outline" size={64} color="#9CA3AF" />
      <Text className="text-gray-500 text-lg font-medium mt-4 mb-2">
        No Applications Yet
      </Text>
      <Text className="text-gray-400 text-center px-8">
        Start applying for jobs to see your applications here
      </Text>
    </View>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View className="flex-1 bg-gray-50">
        {/* Header */}
        <View className="bg-white flex-row items-center justify-between p-4 border-b border-gray-200">
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-semibold text-gray-900">Applied Jobs</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Content */}
        <View className="flex-1">
          {loading && appliedJobs.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color="#3B82F6" />
              <Text className="text-gray-500 mt-2">Loading applications...</Text>
            </View>
          ) : (
            <FlatList
              data={appliedJobs}
              renderItem={renderJobItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ 
                padding: 16,
                flexGrow: 1
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={['#3B82F6']}
                />
              }
              ListEmptyComponent={renderEmpty}
              ListFooterComponent={renderFooter}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      </View>
    </Modal>
  );
};

export default AppliedJobsModal;
