// components/JobCard.jsx

import { MaterialIcons } from '@expo/vector-icons';
import { memo, useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
import { useAppliedJobs } from '../../hooks/useAppliedJobs';
import { eventEmitter, JOB_EVENTS } from '../../utils/eventEmitter';

function JobCard({ job, onJobPress }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [applying, setApplying] = useState(false);
  const [localApplied, setLocalApplied] = useState(false);

  // Use applied jobs hook directly
  const { submitJobApplication, appliedJobsMap } = useAppliedJobs();

  // Check if this job is applied - using appliedJobsMap and local state
  const jobId = job.id || job._id;
  const isApplied = localApplied || appliedJobsMap.has(String(jobId));

  // Sync with applied jobs map only if not locally applied
  useEffect(() => {
    if (!localApplied && appliedJobsMap.has(String(jobId))) {
      setLocalApplied(true);
    }
  }, [appliedJobsMap, jobId, localApplied]);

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
      
      // Set local state immediately for instant UI feedback
      setLocalApplied(true);
      
      // Prepare complete job data for submission
      const completeJobData = {
        ...job,
        id: jobId,
        title: job.title || 'Unknown Position',
        company: {
          name: job.company?.name || job.organisation?.name || 'Unknown Company',
          ...(job.company || job.organisation)
        },
        company_name: job.company?.name || job.organisation?.name || 'Unknown Company',
        organisation: job.organisation || job.company,
        location: typeof job.location === 'object' ? 
          [job.location?.city, job.location?.region || job.location?.state, job.location?.country]
            .filter(Boolean).join(', ') : 
          job.location || 'Unknown Location',
        salary: job.salary || null,
        employment_type: job.employment_type || null,
        description: job.description || '',
        requirements: job.requirements || '',
        published_at: job.published_at || job.created_at || new Date().toISOString(),
        created_at: job.created_at || new Date().toISOString()
      };
      
      // Use the hook's submit function
      await submitJobApplication(jobId, null, completeJobData);
      
      // Emit event for other components to listen
      eventEmitter.emit(JOB_EVENTS.APPLICATION_SUBMITTED, {
        jobId,
        jobDetails: completeJobData
      });
      
      Alert.alert('Success', 'Application submitted successfully!');
    } catch (error) {
      // Revert local state only if the API call fails
      setLocalApplied(false);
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

// Memoize the component with proper comparison
export default memo(JobCard, (prevProps, nextProps) => {
  // Compare job IDs and other relevant props
  const prevJobId = prevProps.job?.id || prevProps.job?._id;
  const nextJobId = nextProps.job?.id || nextProps.job?._id;
  
  return prevJobId === nextJobId && prevProps.job === nextProps.job;
});
