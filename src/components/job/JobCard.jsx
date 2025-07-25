// components/JobCard.jsx

import { memo, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';

function JobCard({ job, onJobPress, onApplyPress, isApplied = false }) {
  const [isExpanded, setIsExpanded] = useState(false);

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
  return (
    <TouchableOpacity
      className="bg-white rounded-xl shadow p-6 mb-4"
      onPress={() => onJobPress?.(job)}
      activeOpacity={0.7}
    >
      <View className="flex-row justify-between items-center mb-2">
        <View>
          <Text className="font-semibold text-lg text-blue-800 pb-1 capitalize">{job.title}</Text>
          <Text className="text-gray-600 pb-3">{job.organisation?.name}</Text>
          <Text className="text-gray-500 capitalize">
            {typeof job.location === 'object' ?
              `${job.location?.city || ''}, ${job.location?.region || ''}` :
              job.location || 'Location not specified'
            }
          </Text>
        </View>
        <View className="px-2 py-1 bg-blue-100 rounded-full">
          <Text className="text-blue-700 text-xs">{job.employment_type?.label}</Text>
        </View>
      </View>

      <Text className="text-gray-800 text-sm mb-2">{getDisplayDescription()}</Text>
      {shouldTruncate && (
        <TouchableOpacity onPress={toggleExpanded} className="mb-2">
          <Text className="text-blue-600 text-sm">
            {isExpanded ? 'Read Less' : 'Read More'}
          </Text>
        </TouchableOpacity>
      )}

      <View className="flex-row items-center justify-between">
        <Text className="text-green-600 font-semibold">
          {job.job_salaries?.salary_min && job.job_salaries?.salary_max ?
          `₹${job.job_salaries?.salary_min?.toLocaleString()} - ₹${job.job_salaries?.salary_max?.toLocaleString()}`: "Not Disclosed"}
        </Text>
        <Text className="text-gray-500 text-sm">2 days ago</Text>
      </View>

      <View className="flex-row mt-3">
        <TouchableOpacity
          className={`px-4 py-2 rounded-lg mr-2 ${
            isApplied ? 'bg-green-600' : 'bg-blue-600'
          }`}
          onPress={() => onApplyPress?.(job)}
          disabled={isApplied}
        >
          <Text className="text-white text-sm">
            {isApplied ? 'Applied' : 'Apply Now'}
          </Text>
        </TouchableOpacity>
         {/*<TouchableOpacity className="border border-gray-300 px-4 py-2 rounded-lg">
          <Text className="text-gray-700 text-sm">Save</Text>
        </TouchableOpacity> */}
      </View>
    </TouchableOpacity>
  );
}

export default memo(JobCard);
