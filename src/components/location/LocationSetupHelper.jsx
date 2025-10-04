// Location Setup Helper Component
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { AutoLocationManager } from '../../services/autoLocationManager';
import { LocationService } from '../../services/locationService';

export const LocationSetupHelper = ({ 
  onLocationUpdated, 
  showSetupButton = true,
  showStatus = true,
  compact = false 
}) => {
  const [locationStatus, setLocationStatus] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkLocationStatus();
  }, []);

  const checkLocationStatus = async () => {
    try {
      const status = await AutoLocationManager.getLocationStatus();
      setLocationStatus(status);
    } catch (error) {
      console.error('LocationSetupHelper - Error checking status:', error);
    }
  };

  const handleAutoLocationSetup = async () => {
    setLoading(true);
    try {
      // Get complete location data with city/state detection
      const locationData = await LocationService.getCompleteLocationData(true);
      
      Alert.alert(
        'Location Detected',
        `Found: ${locationData.city}, ${locationData.state}\n\nWould you like to use this location?`,
        [
          {
            text: 'Cancel',
            style: 'cancel'
          },
          {
            text: 'Use This Location',
            onPress: () => {
              if (onLocationUpdated) {
                onLocationUpdated(locationData);
              }
            }
          }
        ]
      );
      
      await checkLocationStatus();
    } catch (error) {
      console.error('LocationSetupHelper - Detection error:', error);
      Alert.alert(
        'Location Detection Failed',
        'Could not detect your location automatically. Please enter your city and state manually.\n\nYou can enable location access in your device settings for automatic detection.',
        [{ text: 'OK' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleManualUpdate = async () => {
    try {
      const result = await AutoLocationManager.manualLocationUpdate();
      
      if (result.success) {
        Alert.alert(
          'Location Updated',
          `Profile updated with: ${result.locationData.city}, ${result.locationData.state}`,
          [{ text: 'OK' }]
        );
        
        if (onLocationUpdated) {
          onLocationUpdated(result.locationData);
        }
        
        await checkLocationStatus();
      } else {
        Alert.alert('Update Failed', result.message || 'Could not update location');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to update location');
    }
  };

  if (!locationStatus && !showSetupButton) {
    return null;
  }

  if (compact) {
    return (
      <View className="flex-row items-center space-x-2">
        {showSetupButton && (
          <TouchableOpacity
            onPress={handleAutoLocationSetup}
            disabled={loading}
            className="flex-row items-center bg-blue-500 rounded-lg py-2 px-3"
          >
            <Ionicons name="location" size={14} color="white" />
            <Text className="text-white text-xs font-medium ml-1">
              {loading ? 'Detecting...' : 'Auto-Detect'}
            </Text>
          </TouchableOpacity>
        )}
        
        {locationStatus?.currentLocation && showStatus && (
          <Text className="text-xs text-gray-600">
            {typeof locationStatus.currentLocation.city === 'string' ? locationStatus.currentLocation.city : 'Unknown'}, {typeof locationStatus.currentLocation.state === 'string' ? locationStatus.currentLocation.state : 'Unknown'}
          </Text>
        )}
      </View>
    );
  }

  return (
    <View className="p-4 bg-gray-50 rounded-lg mb-4">
      <View className="flex-row items-center mb-3">
        <Ionicons 
          name="location-outline" 
          size={20} 
          color="#6b7280" 
        />
        <Text className="text-base font-medium text-gray-700 ml-2">
          Location Setup
        </Text>
      </View>

      {locationStatus?.currentLocation && showStatus ? (
        <View className="mb-3">
          <Text className="text-sm text-gray-600 mb-2">
            Current: {typeof locationStatus.currentLocation.city === 'string' ? locationStatus.currentLocation.city : 'Unknown'}, {typeof locationStatus.currentLocation.state === 'string' ? locationStatus.currentLocation.state : 'Unknown'}
          </Text>
          <Text className="text-xs text-gray-500 mb-2">
            Last updated: {locationStatus.currentLocation.age} hours ago
          </Text>
          
          {locationStatus.autoLocationEnabled && (
            <Text className="text-xs text-green-600 mb-3">
              ✓ Auto-location updates enabled (every {locationStatus.updateInterval} days)
            </Text>
          )}
          
          <View className="flex-row space-x-2">
            {showSetupButton && (
              <TouchableOpacity
                onPress={handleAutoLocationSetup}
                disabled={loading}
                className="flex-1 flex-row items-center justify-center bg-blue-500 rounded-lg py-2 px-3"
              >
                <Ionicons name="location" size={16} color="white" />
                <Text className="text-white font-medium ml-2">
                  {loading ? 'Detecting...' : 'Update Location'}
                </Text>
              </TouchableOpacity>
            )}
            
            <TouchableOpacity
              onPress={handleManualUpdate}
              className="flex-1 flex-row items-center justify-center bg-green-500 rounded-lg py-2 px-3"
            >
              <Ionicons name="sync" size={16} color="white" />
              <Text className="text-white font-medium ml-2">Sync Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View>
          <Text className="text-sm text-gray-600 mb-3">
            No location data found. Setting up your location helps with better job matching.
          </Text>
          
          {showSetupButton && (
            <TouchableOpacity
              onPress={handleAutoLocationSetup}
              disabled={loading}
              className="flex-row items-center justify-center bg-blue-500 rounded-lg py-3 px-4 mb-2"
            >
              <Ionicons name="location" size={16} color="white" />
              <Text className="text-white font-medium ml-2">
                {loading ? 'Detecting...' : 'Auto-Detect Location'}
              </Text>
            </TouchableOpacity>
          )}
          
          <Text className="text-xs text-gray-500 text-center">
            Or enter city and state manually in your profile
          </Text>
        </View>
      )}
    </View>
  );
};