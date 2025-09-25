import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import logger from '../utils/logger';

const LOCATION_CACHE_KEY = 'cached_user_location';
const LOCATION_CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

export class LocationService {
  static async requestLocationPermission() {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      logger.error('Error requesting location permission:', error);
      return false;
    }
  }

  static async getCurrentLocation(useCache = true) {
    try {
      // Check if we have cached location (within 24 hours)
      if (useCache) {
        const cached = await this.getCachedLocation();
        if (cached) {
          logger.debug('Using cached location:', cached);
          return cached;
        }
      }

      // Request permission
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      logger.debug('Getting fresh location...');
      // Get current location
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
        timeout: 10000, // 10 seconds timeout
      });

      // Reverse geocode to get address
      const address = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      const locationData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        city: address[0]?.city || address[0]?.subregion || 'Unknown City',
        state: address[0]?.region || 'Unknown State',
        country_code: address[0]?.isoCountryCode || 'IN',
        timestamp: Date.now(),
      };

      // Cache the location
      await this.cacheLocation(locationData);
      logger.debug('Location detected and cached:', locationData);
      
      return locationData;
    } catch (error) {
      logger.error('Error getting current location:', error);
      
      // Try to return cached location as fallback
      const cached = await this.getCachedLocation();
      if (cached) {
        logger.debug('Using cached location as fallback:', cached);
        return cached;
      }
      
      throw error;
    }
  }

  static async getCachedLocation() {
    try {
      const cached = await AsyncStorage.getItem(LOCATION_CACHE_KEY);
      if (!cached) return null;

      const locationData = JSON.parse(cached);
      const now = Date.now();
      
      // Check if cache is still valid (24 hours)
      if (now - locationData.timestamp < LOCATION_CACHE_DURATION) {
        return locationData;
      }

      // Cache expired, remove it
      await AsyncStorage.removeItem(LOCATION_CACHE_KEY);
      return null;
    } catch (error) {
      logger.error('Error getting cached location:', error);
      return null;
    }
  }

  static async cacheLocation(locationData) {
    try {
      await AsyncStorage.setItem(LOCATION_CACHE_KEY, JSON.stringify(locationData));
    } catch (error) {
      logger.error('Error caching location:', error);
    }
  }

  static async clearLocationCache() {
    try {
      await AsyncStorage.removeItem(LOCATION_CACHE_KEY);
    } catch (error) {
      logger.error('Error clearing location cache:', error);
    }
  }

  // Get default location for fallback (you can customize this)
  static getDefaultLocation() {
    return {
      latitude: 28.6139, // New Delhi coordinates as default
      longitude: 77.2090,
      city: 'New Delhi',
      state: 'Delhi',
      country_code: 'IN',
      timestamp: Date.now(),
    };
  }

  // Format location for API payload
  static formatLocationForAPI(locationData) {
    if (!locationData) return null;
    
    return {
      city: locationData.city,
      state: locationData.state,
      latitude: locationData.latitude,
      longitude: locationData.longitude,
      country_code: locationData.country_code || 'IN',
    };
  }

  /**
   * Get complete location data with enhanced city/state detection
   * This method provides more detailed location information
   * @param {boolean} forceRefresh - Force getting fresh location data
   * @returns {Object} Complete location data with coordinates and address
   */
  static async getCompleteLocationData(forceRefresh = false) {
    try {
      // Check if we have cached location data that's still valid
      const cached = await this.getCachedLocation();
      if (cached && !forceRefresh && this.isLocationValid(cached)) {
        logger.debug('LocationService - Using cached complete location data');
        return {
          latitude: cached.latitude,
          longitude: cached.longitude,
          city: cached.city,
          state: cached.state,
          country_code: cached.country_code || 'IN',
          timestamp: cached.timestamp,
          source: 'cached'
        };
      }

      logger.debug('LocationService - Getting fresh complete location data...');
      
      // Check permissions
      const hasPermission = await this.requestLocationPermission();
      if (!hasPermission) {
        throw new Error('Location permission denied');
      }

      // Get current location with high accuracy for better reverse geocoding
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000, // 15 seconds timeout for better accuracy
      });

      // Enhanced reverse geocode to get detailed address
      const addressResults = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      let city = 'Unknown City';
      let state = 'Unknown State';
      let country_code = 'IN';

      if (addressResults && addressResults.length > 0) {
        const address = addressResults[0];
        
        // Try multiple fields for city
        city = address.city || 
               address.district || 
               address.subregion || 
               address.locality || 
               'Unknown City';
               
        // Try multiple fields for state  
        state = address.region || 
                address.administrativeArea || 
                address.country || 
                'Unknown State';
                
        country_code = address.isoCountryCode || 'IN';
        
        logger.debug('LocationService - Reverse geocoding result:', {
          city, state, country_code, 
          full_address: address
        });
      }

      const completeData = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        city: city,
        state: state,
        country_code: country_code,
        timestamp: Date.now(),
        source: 'gps'
      };

      // Cache the complete location data
      await this.cacheLocation(completeData);
      logger.debug('LocationService - Complete location data obtained and cached:', completeData);
      
      return completeData;

    } catch (error) {
      logger.error('LocationService - Error getting complete location data:', error);
      
      // Try to return cached data even if expired
      const cached = await this.getCachedLocation();
      if (cached) {
        logger.debug('LocationService - Using expired cached data as fallback');
        return {
          latitude: cached.latitude,
          longitude: cached.longitude,
          city: cached.city,
          state: cached.state,
          country_code: cached.country_code || 'IN',
          timestamp: cached.timestamp,
          source: 'cached_fallback'
        };
      }

      // Instead of providing false coordinates, throw error to let user manually enter
      logger.debug('LocationService - No cached data available, requiring manual input');
      throw new Error('Location detection failed. Please enter your city and state manually.');
    }
  }

  /**
   * Check if location data is still valid (within cache duration)
   * @param {Object} locationData - Cached location data
   * @returns {boolean} Whether location data is still valid
   */
  static isLocationValid(locationData) {
    if (!locationData || !locationData.timestamp) {
      return false;
    }
    
    const now = Date.now();
    const cacheAge = now - locationData.timestamp;
    const isValid = cacheAge < LOCATION_CACHE_DURATION;
    
    logger.debug('LocationService - Cache age:', Math.round(cacheAge / (1000 * 60 * 60)), 'hours');
    return isValid;
  }
}