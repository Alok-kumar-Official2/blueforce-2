// Auto Location Manager Service
// Handles automatic location detection on login and periodic updates
import AsyncStorage from '@react-native-async-storage/async-storage';
import logger from '../utils/logger';
import { updateProfileData } from './api/profileApi';
import { LocationService } from './locationService';

const LOCATION_UPDATE_KEY = '@last_location_update';
const LOCATION_CHECK_INTERVAL = 2 * 24 * 60 * 60 * 1000; // 2 days in milliseconds
const LOCATION_SETTINGS_KEY = '@auto_location_settings';

export class AutoLocationManager {
  // Race condition protection
  static isUpdating = false;

  /**
   * Initialize auto location settings
   */
  static async initializeSettings() {
    try {
      const settings = await AsyncStorage.getItem(LOCATION_SETTINGS_KEY);
      if (!settings) {
        const defaultSettings = {
          autoLocationEnabled: true,
          lastUpdateCheck: null,
          updateInterval: LOCATION_CHECK_INTERVAL,
          loginLocationCheck: true
        };
        await AsyncStorage.setItem(LOCATION_SETTINGS_KEY, JSON.stringify(defaultSettings));
        logger.info('Auto-location: Initialized default settings');
      }
    } catch (error) {
      logger.error('Auto-location: Error initializing settings:', error);
    }
  }

  /**
   * Get auto location settings
   * @returns {Object} Current auto location settings
   */
  static async getSettings() {
    try {
      const settings = await AsyncStorage.getItem(LOCATION_SETTINGS_KEY);
      return settings ? JSON.parse(settings) : {
        autoLocationEnabled: true,
        lastUpdateCheck: null,
        updateInterval: LOCATION_CHECK_INTERVAL,
        loginLocationCheck: true
      };
    } catch (error) {
      logger.error('Auto-location: Error getting settings:', error);
      return {
        autoLocationEnabled: true,
        lastUpdateCheck: null,
        updateInterval: LOCATION_CHECK_INTERVAL,
        loginLocationCheck: true
      };
    }
  }

  /**
   * Update auto location settings
   * @param {Object} newSettings - Updated settings object
   */
  static async updateSettings(newSettings) {
    try {
      if (!newSettings || typeof newSettings !== 'object') {
        throw new Error('Invalid settings object provided');
      }
      
      const currentSettings = await this.getSettings();
      const updatedSettings = { ...currentSettings, ...newSettings };
      await AsyncStorage.setItem(LOCATION_SETTINGS_KEY, JSON.stringify(updatedSettings));
      logger.debug('Auto-location: Settings updated:', newSettings);
    } catch (error) {
      logger.error('Auto-location: Error updating settings:', error);
    }
  }

  /**
   * Check if location update is needed (called on app startup/login)
   * @param {boolean} forceUpdate - Force update regardless of interval
   * @returns {boolean} Whether location was updated
   */
  static async checkAndUpdateLocation(forceUpdate = false) {
    try {
      const settings = await this.getSettings();
      
      if (!settings.autoLocationEnabled && !forceUpdate) {
        logger.debug('Auto-location: Auto location is disabled, skipping update');
        return false;
      }

      const shouldUpdate = await this.shouldUpdateLocation();
      
      if (shouldUpdate || forceUpdate) {
        logger.info('Auto-location: Update needed, performing location update');
        return await this.performLocationUpdate();
      } else {
        logger.debug('Auto-location: No update needed at this time');
        return false;
      }
    } catch (error) {
      logger.error('Auto-location: Error in checkAndUpdateLocation:', error);
      return false;
    }
  }

  /**
   * Check if location should be updated based on last update time
   * @returns {boolean} Whether location should be updated
   */
  static async shouldUpdateLocation() {
    try {
      const lastUpdateStr = await AsyncStorage.getItem(LOCATION_UPDATE_KEY);
      
      if (!lastUpdateStr) {
        logger.debug('Auto-location: First time check, update needed');
        return true; // First time, should update
      }

      const lastUpdate = parseInt(lastUpdateStr);
      const now = Date.now();
      const timeSinceUpdate = now - lastUpdate;
      const settings = await this.getSettings();
      
      const shouldUpdate = timeSinceUpdate > settings.updateInterval;
      
      logger.debug('Auto-location: Time since last update:', 
        Math.round(timeSinceUpdate / (1000 * 60 * 60)), 'hours');
      logger.debug('Auto-location: Should update:', shouldUpdate);
      
      return shouldUpdate;
    } catch (error) {
      logger.error('Auto-location: Error checking update schedule:', error);
      return false;
    }
  }

  /**
   * Perform the actual location update and sync with backend
   * @returns {boolean} Whether update was successful
   */
  static async performLocationUpdate() {
    if (this.isUpdating) {
      logger.debug('Auto-location: Update already in progress, skipping');
      return false;
    }

    try {
      this.isUpdating = true;
      logger.info('Auto-location: Starting location update process');
      
      // Get complete location data with automatic city/state detection
      const locationData = await LocationService.getCompleteLocationData(true);
      
      logger.info('Auto-location: Location detected:', {
        city: locationData.city,
        state: locationData.state,
        coordinates: `${locationData.latitude}, ${locationData.longitude}`,
        source: locationData.source
      });

      // Update user profile with new location
      const success = await this.updateProfileLocation(locationData);
      
      if (success) {
        // Record successful update timestamp
        await AsyncStorage.setItem(LOCATION_UPDATE_KEY, Date.now().toString());
        await this.updateSettings({ lastUpdateCheck: Date.now() });
        logger.info('Auto-location: Profile updated successfully');
        return true;
      } else {
        logger.warn('Auto-location: Profile update failed');
        // Still record the attempt to avoid repeated failures
        await this.updateSettings({ lastUpdateCheck: Date.now() });
        return false;
      }
    } catch (error) {
      logger.error('Auto-location: Location update failed:', error);
      
      // If it's a location detection error, don't retry soon
      if (error.message.includes('Location detection failed') || 
          error.message.includes('Location permission denied')) {
        await this.updateSettings({ lastUpdateCheck: Date.now() });
        logger.debug('Auto-location: Recorded failed attempt to avoid retry loop');
      }
      
      return false;
    } finally {
      this.isUpdating = false;
    }
  }

  /**
   * Update user profile with new location data
   * @param {Object} locationData - Complete location data
   * @returns {boolean} Whether profile update was successful
   */
  static async updateProfileLocation(locationData) {
    try {
      const profilePayload = {
        current_location: {
          city: locationData.city,
          state: locationData.state,
          latitude: locationData.latitude,
          longitude: locationData.longitude,
          country_code: locationData.country_code
        }
      };

      logger.debug('Auto-location: Updating profile with location data');
      
      const result = await updateProfileData(profilePayload);
      
      if (result) {
        logger.debug('Auto-location: Profile API update successful');
        return true;
      } else {
        logger.warn('Auto-location: Profile API update returned false');
        return false;
      }
    } catch (error) {
      logger.error('Auto-location: Profile update error:', error);
      
      // Don't throw error for profile update failures - location was still detected
      // This allows the system to continue working even if API is temporarily unavailable
      return false;
    }
  }

  /**
   * Handle location update on user login
   * @param {string} userId - User ID for logging purposes
   * @returns {Object} Result object with update status and location data
   */
  static async handleLoginLocationUpdate(userId) {
    try {
      logger.info('Auto-location: Handling login location update for user:', userId);
      
      const settings = await this.getSettings();
      
      if (!settings.loginLocationCheck) {
        logger.debug('Auto-location: Login location check is disabled');
        return { success: false, reason: 'disabled' };
      }

      // Check if location update is needed
      const updateNeeded = await this.shouldUpdateLocation();
      
      if (updateNeeded) {
        try {
          const updateSuccess = await this.performLocationUpdate();
          
          if (updateSuccess) {
            const locationData = await LocationService.getCompleteLocationData(false);
            return { 
              success: true, 
              locationData,
              reason: 'updated'
            };
          } else {
            return { 
              success: false, 
              reason: 'update_failed',
              requiresManualInput: true
            };
          }
        } catch (error) {
          logger.error('Auto-location: Login location detection failed:', error);
          return { 
            success: false, 
            reason: 'location_detection_failed',
            requiresManualInput: true,
            message: 'Please enter your city and state manually for better job matching.'
          };
        }
      } else {
        // Return cached location data
        try {
          const locationData = await LocationService.getCompleteLocationData(false);
          return { 
            success: true, 
            locationData,
            reason: 'cached'
          };
        } catch (error) {
          return { 
            success: false, 
            reason: 'no_cached_location',
            requiresManualInput: true,
            message: 'Please enter your city and state for better job matching.'
          };
        }
      }
    } catch (error) {
      logger.error('Auto-location: Login location update error:', error);
      return { 
        success: false, 
        error: error.message,
        reason: 'error',
        requiresManualInput: true
      };
    }
  }

  /**
   * Get location update status and statistics
   * @returns {Object} Status information
   */
  static async getLocationStatus() {
    try {
      const settings = await this.getSettings();
      const lastUpdateStr = await AsyncStorage.getItem(LOCATION_UPDATE_KEY);
      const cachedLocation = await LocationService.getCachedLocation();
      
      return {
        autoLocationEnabled: settings.autoLocationEnabled,
        lastUpdate: lastUpdateStr ? new Date(parseInt(lastUpdateStr)) : null,
        nextUpdateDue: lastUpdateStr ? 
          new Date(parseInt(lastUpdateStr) + settings.updateInterval) : null,
        currentLocation: cachedLocation ? {
          city: cachedLocation.city,
          state: cachedLocation.state,
          coordinates: `${cachedLocation.latitude}, ${cachedLocation.longitude}`,
          age: Math.round((Date.now() - cachedLocation.timestamp) / (1000 * 60 * 60))
        } : null,
        updateInterval: Math.round(settings.updateInterval / (1000 * 60 * 60 * 24)) // in days
      };
    } catch (error) {
      logger.error('Auto-location: Error getting status:', error);
      return {
        autoLocationEnabled: false,
        error: error.message
      };
    }
  }

  /**
   * Manually trigger location update (for settings/debug purposes)
   * @returns {Object} Update result
   */
  static async manualLocationUpdate() {
    try {
      logger.info('Auto-location: Manual location update triggered');
      const success = await this.performLocationUpdate();
      
      if (success) {
        const locationData = await LocationService.getCompleteLocationData(false);
        return {
          success: true,
          locationData,
          message: 'Location updated successfully'
        };
      } else {
        return {
          success: false,
          message: 'Location update failed'
        };
      }
    } catch (error) {
      logger.error('Auto-location: Manual update error:', error);
      return {
        success: false,
        error: error.message,
        message: 'Location update failed with error'
      };
    }
  }

  /**
   * Disable auto location updates
   */
  static async disableAutoLocation() {
    await this.updateSettings({ autoLocationEnabled: false });
    logger.info('Auto-location: Automatic location updates disabled');
  }

  /**
   * Enable auto location updates
   */
  static async enableAutoLocation() {
    await this.updateSettings({ autoLocationEnabled: true });
    logger.info('Auto-location: Automatic location updates enabled');
  }
}
