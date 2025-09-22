// components/JobCard.jsx

import { MaterialIcons } from '@expo/vector-icons';
import { memo, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
import { useAppliedJobs } from '../../hooks/useAppliedJobs';

function JobCard({ job, onJobPress }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [applying, setApplying] = useState(false);

  // Use applied jobs hook directly
  const { isJobApplied, submitJobApplication } = useAppliedJobs();

  // Check if this job is applied - simple check
  const jobId = job.id || job._id;
  const isApplied = isJobApplied(jobId);

  const MAX_DESCRIPTION_LENGTH = 90; // Characters to show before truncation
  const shouldTruncate = job.description && job.description.length > MAX_DESCRIPTION_LENGTH;

  const getDisplayDescription = () => {
    if (!job.description) return '';

    if (shouldTruncate && !isExpanded) {
      return job.description.substring(0, MAX_DESCRIPTION_LENGTH) + '...';
    }

    return job.description;
  };

  const toggleExpanded = () => {
    setIsExpanded(!isExpanded);
  };

  const handleApplyPress = async () => {
    if (isApplied || applying) return;

    try {
      setApplying(true);
      
      // Use the hook's submit function which handles the refresh
      await submitJobApplication(jobId);
      
      Alert.alert('Success', 'Application submitted successfully!');
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };


  // Format salary display
  const formatSalary = () => {
    if (job.salary?.min && job.salary?.max) {
      const currency = job.salary.currency === 'INR' ? '₹' : '$';
      return `${currency}${job.salary.min?.toLocaleString()} - ${currency}${job.salary.max?.toLocaleString()}`;
    }
    return "Not Disclosed";
  };

  // Format location display
  const formatLocation = () => {
    if (typeof job.location === 'object') {
      const parts = [job.location?.city, job.location?.region || job.location?.state, job.location?.country];
      return parts.filter(Boolean).join(', ');
    }
    return job.location || 'Location not specified';
  };

  // Format posted date
  const formatPostedDate = () => {
    if (job.published_at || job.created_at) {
      const date = new Date(job.published_at || job.created_at);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) return '1 day ago';
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
      return `${Math.ceil(diffDays / 30)} months ago`;
    }
    return 'Recently posted';
  };

  return (
    <TouchableOpacity
      style={{ backgroundColor: COLORS.background.card }}
      className="rounded-xl shadow p-4 mb-4"
      onPress={() => onJobPress?.(job)}
      activeOpacity={0.7}
    >
      {/* Header with title and employment type */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1 mr-3">
          <Text
            style={{ color: COLORS.text.primary }}
            className="font-semibold text-lg capitalize leading-tight"
            numberOfLines={2}
          >
            {job.title}
          </Text>
          <Text style={{ color: COLORS.text.secondary }} className="mt-1" numberOfLines={1}>
            {job.company?.name || job.organisation?.name}
          </Text>
          <Text style={{ color: COLORS.text.tertiary }} className="text-sm mt-1 capitalize" numberOfLines={1}>
            {formatLocation()}
          </Text>
        </View>
        <View 
          style={{ 
            backgroundColor: COLORS.background.secondary,
            borderColor: COLORS.border.light 
          }}
          className="px-3 py-1 rounded-full shrink-0 border"
        >
          <Text style={{ color: COLORS.text.primary }} className="text-xs font-medium">
            {job.employment_type?.label || job.employment_type?.code || 'Full-time'}
          </Text>
        </View>
      </View>

      {/* Description */}
      <Text style={{ color: COLORS.text.secondary }} className="text-sm mb-3 leading-relaxed">
        {getDisplayDescription()}
      </Text>
      {shouldTruncate && (
        <TouchableOpacity onPress={toggleExpanded} className="mb-3">
          <Text style={{ color: COLORS.primary.black }} className="text-sm font-medium">
            {isExpanded ? 'Read Less' : 'Read More'}
          </Text>
        </TouchableOpacity>
      )}

      {/* Salary and posted date */}
      <View className="flex-row items-center justify-between mb-4">
        <Text style={{ color: COLORS.text.primary }} className="font-semibold flex-1" numberOfLines={1}>
          {formatSalary()}
        </Text>
        <Text style={{ color: COLORS.text.tertiary }} className="text-sm ml-2">
          {formatPostedDate()}
        </Text>
      </View>

      {/* Action buttons */}
      <View className="flex-row">
        <TouchableOpacity
          style={{
            backgroundColor: isApplied 
              ? COLORS.accent.success 
              : applying 
                ? COLORS.text.tertiary 
                : COLORS.accent.info
          }}
          className="px-4 py-2 rounded-lg mr-2 flex-1"
          onPress={handleApplyPress}
          disabled={isApplied || applying}
        >
          <View className="flex-row items-center justify-center">
            {applying ? (
              <>
                <MaterialIcons name="hourglass-empty" size={16} color={COLORS.primary.white} />
                <Text style={{ color: COLORS.primary.white }} className="text-sm font-medium ml-2">
                  Applying...
                </Text>
              </>
            ) : isApplied ? (
              <>
                <MaterialIcons name="check-circle" size={16} color={COLORS.primary.white} />
                <Text style={{ color: COLORS.primary.white }} className="text-sm font-medium ml-2">
                  Applied
                </Text>
              </>
            ) : (
              <Text style={{ color: COLORS.primary.white }} className="text-sm font-medium">
                Apply Now
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

export default memo(JobCard);
