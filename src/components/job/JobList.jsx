// Job List component
import React from 'react';
import { FlatList, View, Text } from 'react-native';
import JobCard from './JobCard';
import LoadingSpinner from '../common/LoadingSpinner';

const JobList = ({ 
  jobs = [], 
  loading = false, 
  onJobPress,
  onRefresh,
  refreshing = false,
  emptyMessage = 'No jobs found',
  className = '' 
}) => {
  const renderJob = ({ item }) => (
    <JobCard 
      job={item} 
      onPress={() => onJobPress?.(item)}
    />
  );

  const renderEmpty = () => (
    <View className="flex-1 justify-center items-center p-6">
      <Text className="text-gray-500 text-center">{emptyMessage}</Text>
    </View>
  );

  if (loading && jobs.length === 0) {
    return <LoadingSpinner text="Loading jobs..." />;
  }

  return (
    <FlatList
      data={jobs}
      renderItem={renderJob}
      keyExtractor={(item) => item.id?.toString() || Math.random().toString()}
      className={className}
      showsVerticalScrollIndicator={false}
      onRefresh={onRefresh}
      refreshing={refreshing}
      ListEmptyComponent={renderEmpty}
      contentContainerStyle={jobs.length === 0 ? { flex: 1 } : {}}
    />
  );
};

export default JobList;
