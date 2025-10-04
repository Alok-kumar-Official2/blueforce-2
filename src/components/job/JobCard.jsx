// components/JobCard.jsx

import { MaterialIcons } from '@expo/vector-icons';
import { memo, useEffect, useRef, useState } from 'react';
import { Alert, Text, TouchableOpacity, View, Image } from 'react-native';
import { COLORS } from '../../../constant/colors';
import { useAppliedJobs } from '../../hooks/useAppliedJobs';
import { eventEmitter, JOB_EVENTS } from '../../utils/eventEmitter';

function JobCard({ job, onJobPress }) {
  const [applying, setApplying] = useState(false);
  const [localApplied, setLocalApplied] = useState(false);
  const [imageError, setImageError] = useState(false);
  const isMountedRef = useRef(true);

  // Use applied jobs hook directly
  const { submitJobApplication, appliedJobsMap } = useAppliedJobs();

  // Cleanup function to prevent state updates after unmount
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Check if this job is applied - using appliedJobsMap and local state
  const jobId = job.id || job._id;
  const isApplied = localApplied || appliedJobsMap.has(String(jobId));

  // Sync with applied jobs map only if not locally applied
  useEffect(() => {
    if (!localApplied && appliedJobsMap.has(String(jobId))) {
      setLocalApplied(true);
    }
  }, [appliedJobsMap, jobId, localApplied]);

  // Removed description display for compact layout

  const handleApplyPress = async () => {
    if (isApplied || applying) return;
    if (!isMountedRef.current) return;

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
      // Revert local state only if the API call fails and component is mounted
      if (isMountedRef.current) {
        setLocalApplied(false);
      }
      Alert.alert('Error', error.message || 'Failed to submit application');
    } finally {
      // Only update state if component is still mounted
      if (isMountedRef.current) {
        setApplying(false);
      }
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

  // Format posted date - handles ISO 8601 format from API
  const formatPostedDate = () => {
    const timestamp = job.postedAt; // API uses "postedAt" field
    
    if (!timestamp) return 'New';

    try {
      // Parse ISO 8601 timestamp (e.g., "2025-09-25T11:42:31.238")
      const jobDate = new Date(timestamp);
      const now = new Date();
      
      // Check if date is valid
      if (isNaN(jobDate.getTime())) {
        return 'New';
      }
      
      const diffTime = now.getTime() - jobDate.getTime();
      
      // If posted in the future (shouldn't happen but handle gracefully)
      if (diffTime < 0) {
        return 'New';
      }
      
      const diffMinutes = Math.floor(diffTime / (1000 * 60));
      const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));



      // Same day - show in hours/minutes
      const today = new Date();
      const isToday = jobDate.toDateString() === today.toDateString();
      
      if (isToday) {
        if (diffMinutes < 1) return 'Just now';
        if (diffMinutes < 60) return `${diffMinutes}m ago`;
        return `${diffHours}h ago`;
      }
      
      // Past days - only show days (no weeks or months)
      if (diffDays === 1) return '1d ago';
      return `${diffDays}d ago`;
      
    } catch (error) {
      return 'New';
    }
  };

  return (
    <TouchableOpacity
      style={{ backgroundColor: COLORS.background.card }}
      className="rounded-lg shadow p-3 mb-3"
      onPress={() => onJobPress?.(job)}
      activeOpacity={0.7}
    >
      {/* Main content row */}
      <View className="flex-row items-start">
        {/* Company Logo */}
        <View 
          style={{ backgroundColor: COLORS.background.secondary }}
          className="w-12 h-12 rounded-lg mr-3 items-center justify-center overflow-hidden"
        >
          {(job.company?.logo_url || job.organisation?.logo_url) && !imageError ? (
            <Image 
              source={{ uri: job.company?.logo_url || job.organisation?.logo_url }}
              className="w-full h-full"
              resizeMode="contain"
              onError={() => setImageError(true)}
            />
          ) : (
            <Text style={{ color: COLORS.text.primary }} className="font-bold text-lg">
              {(job.company?.name || job.organisation?.name || 'C').charAt(0).toUpperCase()}
            </Text>
          )}
        </View>
        
        {/* Job Info and Salary */}
        <View className="flex-1 mr-3">
          <Text
            style={{ color: COLORS.text.primary }}
            className="font-semibold text-base capitalize leading-tight"
            numberOfLines={1}
          >
            {job.title}
          </Text>
          <Text style={{ color: COLORS.text.secondary }} className="text-sm mt-1" numberOfLines={1}>
            {job.company?.name || job.organisation?.name}
          </Text>
          <Text style={{ color: COLORS.text.tertiary }} className="text-xs mt-0.5 capitalize" numberOfLines={1}>
            {formatLocation()}
          </Text>
          <Text style={{ color: COLORS.text.primary }} className="font-semibold text-sm mt-1" numberOfLines={1}>
            {formatSalary()}
          </Text>
        </View>
        
        {/* Right Column: Posted Time, Employment Type, Apply Button */}
        <View className="items-center" style={{ minWidth: 80 }}>
          {/* Posted Time */}
          <Text style={{ color: COLORS.text.tertiary }} className="text-xs mb-2 text-center">
            {formatPostedDate()}
          </Text>
          
          {/* Employment Type - Simple text like company name */}
          <Text style={{ color: COLORS.text.secondary }} className="text-xs mb-3 text-center">
            {job.employment_type?.label || job.employment_type?.code || 'Full-time'}
          </Text>
          
          {/* Apply Button */}
          <TouchableOpacity
            style={{
              backgroundColor: isApplied 
                ? COLORS.accent.success 
                : applying 
                  ? COLORS.text.tertiary 
                  : COLORS.accent.info
            }}
            className="px-3 py-1.5 rounded-md"
            onPress={handleApplyPress}
            disabled={isApplied || applying}
          >
            <View className="flex-row items-center justify-center">
              {applying ? (
                <>
                  <MaterialIcons name="hourglass-empty" size={12} color={COLORS.primary.white} />
                  <Text style={{ color: COLORS.primary.white }} className="text-xs font-medium ml-1">
                    Applying...
                  </Text>
                </>
              ) : isApplied ? (
                <>
                  <MaterialIcons name="check-circle" size={12} color={COLORS.primary.white} />
                  <Text style={{ color: COLORS.primary.white }} className="text-xs font-medium ml-1">
                    Applied
                  </Text>
                </>
              ) : (
                <Text style={{ color: COLORS.primary.white }} className="text-xs font-medium">
                  Apply Now
                </Text>
              )}
            </View>
          </TouchableOpacity>
        </View>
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
