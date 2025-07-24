import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const JobResultsHeader = ({ 
  jobCount = 0, 
  searchTerm = '', 
  location = '', 
  onSortPress,
  sortBy = 'relevance' 
}) => {
  const getSortLabel = () => {
    switch (sortBy) {
      case 'date': return 'Most recent';
      case 'relevance': return 'Most relevant';
      case 'salary': return 'Salary';
      default: return 'Most relevant';
    }
  };

  const getResultsText = () => {
    if (jobCount === 0) return 'No jobs found';
    if (jobCount === 1) return '1 job';
    return `${jobCount.toLocaleString()} jobs`;
  };

  const getSearchContext = () => {
    const parts = [];
    if (searchTerm) parts.push(`"${searchTerm}"`);
    if (location) parts.push(`in ${location}`);
    return parts.join(' ');
  };

  return (
    <View style={styles.container}>
      {/* Results count and search context */}
      <View style={styles.resultsInfo}>
        <Text style={styles.resultsCount}>{getResultsText()}</Text>
        {getSearchContext() && (
          <Text style={styles.searchContext}>
            {getSearchContext()}
          </Text>
        )}
      </View>

      {/* Sort button */}
      {jobCount > 0 && (
        <TouchableOpacity 
          style={styles.sortButton}
          onPress={onSortPress}
          activeOpacity={0.7}
        >
          <Text style={styles.sortText}>{getSortLabel()}</Text>
          <MaterialIcons name="keyboard-arrow-down" size={20} color="#666" />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  resultsInfo: {
    flex: 1,
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 2,
  },
  searchContext: {
    fontSize: 14,
    color: '#666',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F3F2EF',
  },
  sortText: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
});

export default JobResultsHeader;
