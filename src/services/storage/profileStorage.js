import AsyncStorage from '@react-native-async-storage/async-storage';

// Storage keys
const STORAGE_KEYS = {
  EMPLOYER_PROFILE: 'employer_profile_data',
  JOBSEEKER_PROFILE: 'jobseeker_profile_data',
  PROFILE_CACHE_TIMESTAMP: 'profile_cache_timestamp',
  COMPANY_LOGO_CACHE: 'company_logo_cache',
  DOCUMENTS_CACHE: 'documents_cache',
};

// Cache duration (30 minutes)
const CACHE_DURATION = 30 * 60 * 1000;

/**
 * Profile Storage Service
 * Handles caching and persistence of profile data
 */
class ProfileStorageService {
  
  /**
   * Save employer profile data to storage
   */
  async saveEmployerProfile(profileData) {
    try {
      const dataToStore = {
        ...profileData,
        timestamp: Date.now(),
        version: '1.0',
      };
      
      await AsyncStorage.setItem(
        STORAGE_KEYS.EMPLOYER_PROFILE,
        JSON.stringify(dataToStore)
      );
      
      console.log('Employer profile saved to storage');
      return true;
    } catch (error) {
      console.error('Error saving employer profile:', error);
      return false;
    }
  }

  /**
   * Get employer profile data from storage
   */
  async getEmployerProfile() {
    try {
      const storedData = await AsyncStorage.getItem(STORAGE_KEYS.EMPLOYER_PROFILE);
      
      if (!storedData) {
        return null;
      }
      
      const parsedData = JSON.parse(storedData);
      
      // Check if data is still valid (not expired)
      const isExpired = Date.now() - parsedData.timestamp > CACHE_DURATION;
      
      if (isExpired) {
        console.log('Cached profile data expired');
        await this.clearEmployerProfile();
        return null;
      }
      
      console.log('Employer profile loaded from storage');
      return parsedData;
    } catch (error) {
      console.error('Error loading employer profile:', error);
      return null;
    }
  }

  /**
   * Save jobseeker profile data to storage
   */
  async saveJobseekerProfile(profileData, userId) {
    try {
      const dataToStore = {
        ...profileData,
        userId: userId, // Store user ID with profile
        timestamp: Date.now(),
        version: '1.0',
      };

      // Use user-specific key
      const storageKey = `${STORAGE_KEYS.JOBSEEKER_PROFILE}_${userId}`;
      await AsyncStorage.setItem(storageKey, JSON.stringify(dataToStore));

      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get jobseeker profile data from storage
   */
  async getJobseekerProfile(userId) {
    try {
      if (!userId) {
        console.log('No userId provided for jobseeker profile retrieval');
        return null;
      }

      const storageKey = `${STORAGE_KEYS.JOBSEEKER_PROFILE}_${userId}`;
      const storedData = await AsyncStorage.getItem(storageKey);

      if (!storedData) {
        
        return null;
      }

      const parsedData = JSON.parse(storedData);

      // Verify this data belongs to the correct user
      if (parsedData.userId !== userId) {
        console.log('Cached profile belongs to different user, clearing...');
        await this.clearJobseekerProfile(userId);
        return null;
      }

      // Check if data is still valid
      const isExpired = Date.now() - parsedData.timestamp > CACHE_DURATION;

      if (isExpired) {
        console.log('Cached jobseeker profile data expired');
        await this.clearJobseekerProfile(userId);
        return null;
      }

      console.log(`Jobseeker profile loaded from storage for user: ${userId}`);
      return parsedData;
    } catch (error) {
      console.error('Error loading jobseeker profile:', error);
      return null;
    }
  }

  /**
   * Cache company logo URL
   */
  async cacheCompanyLogo(logoUrl, companyId) {
    try {
      const logoCache = {
        url: logoUrl,
        companyId,
        timestamp: Date.now(),
      };
      
      await AsyncStorage.setItem(
        STORAGE_KEYS.COMPANY_LOGO_CACHE,
        JSON.stringify(logoCache)
      );
      
      return true;
    } catch (error) {
      console.error('Error caching company logo:', error);
      return false;
    }
  }

  /**
   * Get cached company logo
   */
  async getCachedCompanyLogo(companyId) {
    try {
      const cachedData = await AsyncStorage.getItem(STORAGE_KEYS.COMPANY_LOGO_CACHE);
      
      if (!cachedData) {
        return null;
      }
      
      const logoCache = JSON.parse(cachedData);
      
      // Check if it's for the same company and not expired
      if (logoCache.companyId === companyId) {
        const isExpired = Date.now() - logoCache.timestamp > CACHE_DURATION;
        
        if (!isExpired) {
          return logoCache.url;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error getting cached company logo:', error);
      return null;
    }
  }

  /**
   * Cache document URLs
   */
  async cacheDocuments(documents, userId) {
    try {
      const documentsCache = {
        documents,
        userId,
        timestamp: Date.now(),
      };
      
      await AsyncStorage.setItem(
        STORAGE_KEYS.DOCUMENTS_CACHE,
        JSON.stringify(documentsCache)
      );
      
      return true;
    } catch (error) {
      console.error('Error caching documents:', error);
      return false;
    }
  }

  /**
   * Get cached documents
   */
  async getCachedDocuments(userId) {
    try {
      const cachedData = await AsyncStorage.getItem(STORAGE_KEYS.DOCUMENTS_CACHE);
      
      if (!cachedData) {
        return null;
      }
      
      const documentsCache = JSON.parse(cachedData);
      
      // Check if it's for the same user and not expired
      if (documentsCache.userId === userId) {
        const isExpired = Date.now() - documentsCache.timestamp > CACHE_DURATION;
        
        if (!isExpired) {
          return documentsCache.documents;
        }
      }
      
      return null;
    } catch (error) {
      console.error('Error getting cached documents:', error);
      return null;
    }
  }

  /**
   * Clear employer profile cache
   */
  async clearEmployerProfile() {
    try {
      await AsyncStorage.removeItem(STORAGE_KEYS.EMPLOYER_PROFILE);
      console.log('Employer profile cache cleared');
      return true;
    } catch (error) {
      console.error('Error clearing employer profile cache:', error);
      return false;
    }
  }

  /**
   * Clear jobseeker profile cache
   */
  async clearJobseekerProfile(userId = null) {
    try {
      if (userId) {
        // Clear specific user's profile
        const storageKey = `${STORAGE_KEYS.JOBSEEKER_PROFILE}_${userId}`;
        await AsyncStorage.removeItem(storageKey);
        
      } else {
        // Clear all jobseeker profiles (for complete logout)
        const allKeys = await AsyncStorage.getAllKeys();
        const jobseekerKeys = allKeys.filter(key =>
          key.startsWith(STORAGE_KEYS.JOBSEEKER_PROFILE)
        );
        if (jobseekerKeys.length > 0) {
          await AsyncStorage.multiRemove(jobseekerKeys);
          console.log('All jobseeker profile caches cleared');
        }
      }
      return true;
    } catch (error) {
      console.error('Error clearing jobseeker profile cache:', error);
      return false;
    }
  }

  /**
   * Clear all profile caches
   */
  async clearAllCaches() {
    try {
      // Get all keys and find profile-related ones
      const allKeys = await AsyncStorage.getAllKeys();
      const profileKeys = allKeys.filter(key =>
        key.startsWith(STORAGE_KEYS.EMPLOYER_PROFILE) ||
        key.startsWith(STORAGE_KEYS.JOBSEEKER_PROFILE) ||
        key === STORAGE_KEYS.PROFILE_CACHE_TIMESTAMP ||
        key === STORAGE_KEYS.COMPANY_LOGO_CACHE ||
        key === STORAGE_KEYS.DOCUMENTS_CACHE
      );

      if (profileKeys.length > 0) {
        await AsyncStorage.multiRemove(profileKeys);
        
      } else {
        
      }

      return true;
    } catch (error) {
      console.error('❌ Error clearing all caches:', error);
      return false;
    }
  }

  /**
   * Get cache size and info
   */
  async getCacheInfo() {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const profileKeys = keys.filter(key => 
        Object.values(STORAGE_KEYS).includes(key)
      );
      
      const cacheInfo = {
        totalKeys: profileKeys.length,
        keys: profileKeys,
        estimatedSize: 0,
      };
      
      // Get size estimation
      for (const key of profileKeys) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          cacheInfo.estimatedSize += data.length;
        }
      }
      
      return cacheInfo;
    } catch (error) {
      console.error('Error getting cache info:', error);
      return null;
    }
  }
}

// Export singleton instance
export const profileStorage = new ProfileStorageService();
export default profileStorage;
