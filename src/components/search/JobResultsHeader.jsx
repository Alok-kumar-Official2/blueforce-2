import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';

const JobResultsHeader = ({ 
  jobCount = 0, 
  searchTerm = '', 
  location = '', 
  onMapViewPress,
  showMapView = false 
}) => {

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

      {/* Map View button */}
      {jobCount > 0 && (
        <TouchableOpacity 
          style={styles.mapButton}
          onPress={onMapViewPress}
          activeOpacity={0.7}
        >
          <MaterialIcons name="map" size={18} color={showMapView ? "#007AFF" : "#666"} />
          <Text style={[styles.mapText, { color: showMapView ? "#007AFF" : "#666" }]}>
            Map View
          </Text>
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
  mapButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#F3F2EF',
  },
  mapText: {
    fontSize: 14,
    marginLeft: 4,
  },
});

export default JobResultsHeader;
