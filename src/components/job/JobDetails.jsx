// Job Details component
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const formatLocationText = (location) => {
  if (!location) return 'Location not specified';
  
  // If it's already a string, return it
  if (typeof location === 'string') return location;
  
  // If it's an object, try to extract meaningful text
  if (typeof location === 'object') {
    return location.name || location.city || location.region || 'Unknown location';
  }
  
  return 'Location not specified';
};

const JobDetails = ({ job, onApply, onBack, className = '' }) => {
  if (!job) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-gray-500">Job details not available</Text>
      </View>
    );
  }

  return (
    <ScrollView className={`flex-1 bg-white ${className}`}>
      {/* Header */}
      <View className="p-6 border-b border-gray-200">
        <TouchableOpacity 
          onPress={onBack}
          className="mb-4"
        >
          <Ionicons name="arrow-back" size={24} color="#374151" />
        </TouchableOpacity>
        
        <Text className="text-2xl font-bold text-gray-900 mb-2">
          {job.title}
        </Text>
        <Text className="text-lg text-gray-600 mb-1">
          {job.organisation?.name}
        </Text>
        <Text className="text-gray-500">
          {formatLocationText(job.location?.city)}, {formatLocationText(job.location?.region)}
        </Text>
        
        <View className="flex-row mt-4">
          <View className="px-3 py-1 bg-blue-100 rounded-full mr-2">
            <Text className="text-blue-700 text-sm">
              {job.employment_type?.label}
            </Text>
          </View>
          {job.salary && (
            <View className="px-3 py-1 bg-green-100 rounded-full">
              <Text className="text-green-700 text-sm">
                ${job.salary}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Content */}
      <View className="p-6">
        {job.description && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Description
            </Text>
            <Text className="text-gray-700 leading-6">
              {job.description}
            </Text>
          </View>
        )}

        {job.requirements && (
          <View className="mb-6">
            <Text className="text-lg font-semibold text-gray-900 mb-3">
              Requirements
            </Text>
            <Text className="text-gray-700 leading-6">
              {job.requirements}
            </Text>
          </View>
        )}
      </View>

      {/* Apply Button */}
      <View className="p-6 border-t border-gray-200">
        <TouchableOpacity
          onPress={() => onApply?.(job)}
          className="bg-blue-600 py-4 rounded-lg"
        >
          <Text className="text-white text-center font-semibold text-lg">
            Apply Now
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default JobDetails;
