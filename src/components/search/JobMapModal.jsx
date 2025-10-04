import React, { useEffect, useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { COLORS } from '../../../constant/colors';
import { LocationService } from '../../services/locationService';

const { width, height } = Dimensions.get('window');

const JobMapModal = ({ visible, onClose, jobs = [], onJobPress }) => {
  const [userLocation, setUserLocation] = useState(null);
  const [mapRegion, setMapRegion] = useState(null);
  const [loadingLocation, setLoadingLocation] = useState(true);

  useEffect(() => {
    if (visible) {
      getCurrentLocation();
    }
  }, [visible]);

  const getCurrentLocation = async () => {
    try {
      setLoadingLocation(true);
      
      const location = await LocationService.getCurrentLocation(true);
      
      if (location && location.latitude && location.longitude) {
        const userCoords = {
          latitude: location.latitude,
          longitude: location.longitude,
        };
        setUserLocation(userCoords);
        
        // Calculate optimal region to show both user and job locations
        const optimalRegion = calculateOptimalRegion(userCoords, processedJobs);
        setMapRegion(optimalRegion);
      } else {
        // Default to Bangalore if location not available
        const defaultRegion = {
          latitude: 12.9716,
          longitude: 77.5946,
          latitudeDelta: 0.2,
          longitudeDelta: 0.2,
        };
        setMapRegion(defaultRegion);
        
        // Jobs are already processed
      }
    } catch (error) {
      console.error('Error getting user location:', error);
      
      // Default to Bangalore
      const defaultRegion = {
        latitude: 12.9716,
        longitude: 77.5946,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      };
      setMapRegion(defaultRegion);
    } finally {
      setLoadingLocation(false);
    }
  };

  const formatSalary = (salary) => {
    if (!salary || !salary.min) return 'Salary not disclosed';
    
    const currency = salary.currency === 'INR' ? '₹' : '$';
    const min = salary.min >= 100000 ? `${(salary.min / 100000).toFixed(1)}L` : `${(salary.min / 1000).toFixed(0)}K`;
    const max = salary.max >= 100000 ? `${(salary.max / 100000).toFixed(1)}L` : `${(salary.max / 1000).toFixed(0)}K`;
    
    return `${currency}${min} - ${currency}${max}`;
  };

  // Memoize the job processing to prevent infinite re-renders
  const processedJobs = useMemo(() => {
    
    const validJobs = jobs.filter(job => {
      if (!job.location) {
        return false;
      }
      
      const lat = parseFloat(job.location.latitude);
      const lng = parseFloat(job.location.longitude);
      
      // Check for valid coordinates (allow all valid coordinates for now)
      const isValidCoords = !isNaN(lat) && !isNaN(lng) && 
                           lat >= -90 && lat <= 90 && 
                           lng >= -180 && lng <= 180;
      
      return isValidCoords;
    });
    
    // Add stable offsets to prevent overlapping markers
    const jobsWithOffsets = validJobs.map((job, index) => {
      const baseLatitude = parseFloat(job.location.latitude);
      const baseLongitude = parseFloat(job.location.longitude);
      
      // Create more visible and predictable offsets based on index
      const offsetDistance = 0.005; // ~500m offset for better visibility
      const angleStep = (2 * Math.PI) / Math.max(validJobs.length, 4); // Distribute around circle
      const angle = index * angleStep;
      
      const offsetLat = baseLatitude + Math.cos(angle) * offsetDistance;
      const offsetLng = baseLongitude + Math.sin(angle) * offsetDistance;
      
      return {
        ...job,
        displayCoordinates: {
          latitude: offsetLat,
          longitude: offsetLng
        },
        originalCoordinates: {
          latitude: baseLatitude,
          longitude: baseLongitude
        }
      };
    });
    

    
    return jobsWithOffsets;
  }, [jobs]); // Only recalculate when jobs array changes

  const calculateOptimalRegion = (userLoc, validJobs) => {
    
    if (validJobs.length === 0) {
      // If no valid jobs, center on user location or default
      const centerLat = userLoc?.latitude || 12.9716;
      const centerLng = userLoc?.longitude || 77.5946;
      
      return {
        latitude: centerLat,
        longitude: centerLng,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    // Include user location in bounds calculation if available
    let minLat = userLoc?.latitude || validJobs[0].location.latitude;
    let maxLat = userLoc?.latitude || validJobs[0].location.latitude;
    let minLng = userLoc?.longitude || validJobs[0].location.longitude;
    let maxLng = userLoc?.longitude || validJobs[0].location.longitude;

    validJobs.forEach(job => {
      // Use display coordinates for region calculation to ensure all offset markers are visible
      const lat = job.displayCoordinates ? job.displayCoordinates.latitude : parseFloat(job.location.latitude);
      const lng = job.displayCoordinates ? job.displayCoordinates.longitude : parseFloat(job.location.longitude);
      
      minLat = Math.min(minLat, lat);
      maxLat = Math.max(maxLat, lat);
      minLng = Math.min(minLng, lng);
      maxLng = Math.max(maxLng, lng);
    });

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    
    // Calculate deltas with minimum zoom to ensure visibility
    let latDelta = Math.max((maxLat - minLat) * 2.0, 0.05); // 2x padding, minimum 0.05
    let lngDelta = Math.max((maxLng - minLng) * 2.0, 0.05);
    
    // If all jobs are at same location, zoom out a bit to show area
    if (latDelta < 0.02) latDelta = 0.05;
    if (lngDelta < 0.02) lngDelta = 0.05;


    
    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: latDelta,
      longitudeDelta: lngDelta,
    };
  };

  const handleMarkerPress = (job) => {
    Alert.alert(
      job.title,
      `Company: ${job.company?.name || 'Unknown'}\nLocation: ${job.location?.city}, ${job.location?.state}\nSalary: ${formatSalary(job.salary)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'View Details', 
          onPress: () => {
            onClose();
            onJobPress(job);
          }
        }
      ]
    );
  };

  const handleMyLocationPress = () => {
    if (userLocation && mapRegion) {
      setMapRegion({
        ...mapRegion,
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
      });
    } else {
      getCurrentLocation();
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Job Locations Map</Text>
          <TouchableOpacity onPress={handleMyLocationPress} style={styles.locationButton}>
            <MaterialIcons name="my-location" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Job count info */}
        <View style={styles.infoBar}>
          <Text style={styles.infoText}>
            Showing {processedJobs.length} of {jobs.length} jobs on map
          </Text>
          {jobs.length > processedJobs.length && (
            <Text style={styles.warningText}>
              {jobs.length - processedJobs.length} jobs don't have location coordinates
            </Text>
          )}
        </View>

        {/* Map View */}
        {loadingLocation ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={COLORS.primary} />
            <Text style={styles.loadingText}>Loading map...</Text>
          </View>
        ) : mapRegion ? (
          <MapView
            style={styles.map}
            provider={PROVIDER_GOOGLE}
            region={mapRegion}
            onRegionChangeComplete={setMapRegion}
            showsUserLocation={!!userLocation}
            showsMyLocationButton={false}
          >
            {/* User location marker */}
            {userLocation && (
              <Marker
                coordinate={userLocation}
                title="Your Location"
                description="You are here"
                pinColor="blue"
              />
            )}

            {/* Job markers */}
            {processedJobs.map((job, index) => (
              <Marker
                key={`${job.id}-${index}`}
                coordinate={job.displayCoordinates}
                title={job.title}
                description={`${job.company?.name || 'Unknown Company'} • ${formatSalary(job.salary)}`}
                onPress={() => handleMarkerPress(job)}
                pinColor="red"
              />
            ))}
          </MapView>
        ) : (
          <View style={styles.errorContainer}>
            <MaterialIcons name="location-off" size={64} color="#ccc" />
            <Text style={styles.errorText}>Unable to load map</Text>
            <TouchableOpacity style={styles.retryButton} onPress={getCurrentLocation}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Legend */}
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, { backgroundColor: 'blue' }]} />
            <Text style={styles.legendText}>Your Location</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendMarker, { backgroundColor: 'red' }]} />
            <Text style={styles.legendText}>Job Locations</Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  closeButton: {
    padding: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  locationButton: {
    padding: 4,
  },
  infoBar: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f8f9fa',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  infoText: {
    fontSize: 14,
    color: '#666',
  },
  warningText: {
    fontSize: 12,
    color: '#ff6b6b',
    marginTop: 2,
  },
  map: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  errorText: {
    fontSize: 18,
    color: '#666',
    marginTop: 16,
    marginBottom: 20,
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
  },
  retryText: {
    color: 'white',
    fontWeight: '600',
  },
  markerContainer: {
    alignItems: 'center',
  },
  jobMarker: {
    backgroundColor: '#FF4444',
    borderRadius: 25,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 8,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#f8f9fa',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  legendMarker: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 6,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
});

export default JobMapModal;