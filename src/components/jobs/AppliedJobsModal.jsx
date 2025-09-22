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
import { COLORS } from '../../../constant/colors';
import { getCurrentStatus, getDisplayStatus } from '../../services/api/jobApplicationApi';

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

  const getStatusStyle = (status) => {
    // Handle new API status format (array of status objects)
    const currentStatus = getCurrentStatus(status);
    
    if (!currentStatus) {
      return {
        backgroundColor: COLORS.background.secondary,
        color: COLORS.text.secondary
      };
    }

    // All status styles use black/white theme only
    switch (currentStatus.toLowerCase()) {
      case 'applied':
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.text.primary
        };
      case 'reviewed':
      case 'reviewing':
        return {
          backgroundColor: COLORS.primary.black,
          color: COLORS.primary.white
        };
      case 'shortlisted':
        return {
          backgroundColor: COLORS.primary.black,
          color: COLORS.primary.white
        };
      case 'interview scheduled':
      case 'interviewscheduled':
        return {
          backgroundColor: COLORS.primary.black,
          color: COLORS.primary.white
        };
      case 'hired':
      case 'accepted':
        return {
          backgroundColor: COLORS.primary.black,
          color: COLORS.primary.white
        };
      case 'rejected':
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.text.tertiary
        };
      default:
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.text.secondary
        };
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
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.warn('Date formatting error:', error);
      return 'Unknown date';
    }
  };

  const renderJobItem = ({ item }) => {

    // Safety checks for job data
    const job = item?.job || {};
    const title = job.title || 'Unknown Position';
    const companyName = job.company_name || job.company?.name || 'Unknown Company';
    const location = typeof job.location === 'string' ? job.location :
                    (job.location?.city || job.location?.name || 'Unknown Location');
    const salaryRange = job.salary_range || job.salary || null;

    // Use the helper function to get current status
    const status = getCurrentStatus(item.status);

    try {
      const statusStyle = getStatusStyle(status);
      
      return (
        <TouchableOpacity
          onPress={() => handleJobPress(item)}
          style={{ 
            backgroundColor: COLORS.background.card,
            borderColor: COLORS.border.light 
          }}
          className="border rounded-lg p-4 mb-3"
        >
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1 mr-3">
              <Text style={{ color: COLORS.text.primary }} className="text-lg font-semibold mb-1">
                {String(title)}
              </Text>
              <Text style={{ color: COLORS.text.secondary }} className="mb-1">{String(companyName)}</Text>
              <Text style={{ color: COLORS.text.tertiary }} className="text-sm">{String(location)}</Text>
            </View>
            <View 
              style={{ 
                backgroundColor: statusStyle.backgroundColor,
                borderColor: COLORS.border.light 
              }}
              className="px-2 py-1 rounded-full border"
            >
              <Text 
                style={{ color: statusStyle.color }}
                className="text-xs font-medium capitalize"
              >
                {getDisplayStatus(item.status)}
              </Text>
            </View>
          </View>

          {salaryRange && (
            <Text style={{ color: COLORS.accent.success }} className="font-medium mb-2">
              {typeof salaryRange === 'string' ? salaryRange : `$${salaryRange}`}
            </Text>
          )}

          <View className="flex-row justify-between items-center">
            <Text className="text-gray-500 text-sm">
              Applied: {String(formatDate(item.applied_at || item.created_at || item.date))}
            </Text>
            <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
          </View>
        </TouchableOpacity>
      );
    } catch (error) {
      console.error('Error rendering applied job item:', error);
      return (
        <View 
          style={{ 
            backgroundColor: '#FEF2F2', 
            borderColor: COLORS.accent.error + '40' 
          }}
          className="border rounded-lg p-4 mb-3"
        >
          <Text style={{ color: COLORS.accent.error }}>Error displaying job application</Text>
        </View>
      );
    }
  };

  const renderFooter = () => {
    if (!hasMore) return null;
    
    return (
      <View className="py-4">
        <TouchableOpacity
          onPress={onLoadMore}
          style={{ backgroundColor: COLORS.primary.black }}
          className="py-3 px-6 rounded-lg items-center"
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={COLORS.primary.white} size="small" />
          ) : (
            <Text style={{ color: COLORS.primary.white }} className="font-medium">Load More</Text>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  const renderEmpty = () => (
    <View className="flex-1 justify-center items-center py-12">
      <Ionicons name="briefcase-outline" size={64} color={COLORS.text.tertiary} />
      <Text style={{ color: COLORS.text.secondary }} className="text-lg font-medium mt-4 mb-2">
        No Applications Yet
      </Text>
      <Text style={{ color: COLORS.text.tertiary }} className="text-center px-8">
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
      <View style={{ backgroundColor: COLORS.background.secondary }} className="flex-1">
        {/* Header */}
        <View 
          style={{ 
            backgroundColor: COLORS.background.card,
            borderBottomColor: COLORS.border.light 
          }}
          className="flex-row items-center justify-between p-4 border-b"
        >
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={COLORS.text.primary} />
          </TouchableOpacity>
          <Text style={{ color: COLORS.text.primary }} className="text-lg font-semibold">Applied Jobs</Text>
          <View style={{ width: 24 }} />
        </View>

        {/* Content */}
        <View className="flex-1">
          {loading && appliedJobs.length === 0 ? (
            <View className="flex-1 justify-center items-center">
              <ActivityIndicator size="large" color={COLORS.primary.black} />
              <Text style={{ color: COLORS.text.secondary }} className="mt-2">Loading applications...</Text>
            </View>
          ) : (
            <FlatList
              data={appliedJobs}
              renderItem={renderJobItem}
              keyExtractor={(item, index) => item.id?.toString() || item._id?.toString() || index.toString()}
              contentContainerStyle={{ 
                padding: 16,
                flexGrow: 1
              }}
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primary.black]}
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
