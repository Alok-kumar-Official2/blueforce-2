
import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import { COLORS } from '../../constant/colors';
import JobCard from '../../src/components/job/JobCard';
import JobDetailsModal from '../../src/components/job/JobDetailsModal';
import FilterModal from '../../src/components/search/FilterModal';
import JobMapModal from '../../src/components/search/JobMapModal';
import JobResultsHeader from '../../src/components/search/JobResultsHeader';
import SearchBarSection from '../../src/components/search/SearchBarSection';
import { useAppliedJobs } from '../../src/hooks/useAppliedJobs';
import { useProfile } from '../../src/hooks/useProfile';

// Keep the old imports as fallback
import { filterJobsAdvanced, getAllJobs, getJobById, searchJobs, searchJobsByLocation } from '../../src/services/job/JobService';
import { eventEmitter, JOB_EVENTS } from '../../src/utils/eventEmitter';

export default function SearchScreen() {
  const { profileData } = useProfile();
  const { refreshAppliedJobs } = useAppliedJobs(); // Add this for refresh
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [searchCollapsed, setSearchCollapsed] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [refreshing, setRefreshing] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchCache, setSearchCache] = useState(new Map());
  const [showMapView, setShowMapView] = useState(false);

  const fetchJobs = useCallback(async (forceRefresh = false) => {
    // Prevent multiple simultaneous calls
    if (loading && !forceRefresh) {
      return;
    }

    try {
      // Create cache key for this search
      const trimmedTitle = jobTitle?.trim();
      const trimmedLocation = location?.trim();
      const cacheKey = `${trimmedTitle || ''}_${trimmedLocation || ''}`;
      
      // Check cache first (unless force refresh)
      if (!forceRefresh && searchCache.has(cacheKey)) {
        const cachedResults = searchCache.get(cacheKey);
        setJobs(cachedResults);
        return;
      }

      setLoading(true);
      let results = [];

      // Determine which API to use based on search criteria with validation
      if (trimmedTitle && trimmedLocation) {
        // Both title and location - use search API
        if (trimmedLocation.length >= 2) {
          results = await searchJobs(trimmedTitle, trimmedLocation);
        } else {
          // Location too short, just search by title
          results = await searchJobs(trimmedTitle, '');
        }
      } else if (trimmedLocation && !trimmedTitle) {
        // Only location - validate minimum length for location search API
        if (trimmedLocation.length >= 2) {
          results = await searchJobsByLocation(trimmedLocation);
        } else {
          // Location too short, get all jobs instead
          results = await getAllJobs(1);
        }
      } else if (trimmedTitle && !trimmedLocation) {
        // Only title - use search API with empty location
        results = await searchJobs(trimmedTitle, '');
      } else {
        // No search terms - get all jobs
        results = await getAllJobs(1);
      }

      const finalResults = results || [];
      setJobs(finalResults);
      
      // Cache the results (limit cache size to prevent memory issues)
      setSearchCache(prev => {
        const newCache = new Map(prev);
        newCache.set(cacheKey, finalResults);
        // Keep only last 20 searches in cache
        if (newCache.size > 20) {
          const firstKey = newCache.keys().next().value;
          newCache.delete(firstKey);
        }
        return newCache;
      });
      
    } catch (error) {
      // Handle specific error cases
      if (error.response?.status === 400) {
        // Bad request - likely validation error, show empty results
        setJobs([]);
      } else {
        // Other errors - try fallback to all jobs
        try {
          const fallbackResults = await getAllJobs(1);
          setJobs(fallbackResults || []);
        } catch (fallbackError) {
          setJobs([]);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [jobTitle, location, loading, searchCache]);

  const applyFilterHandler = async (selectedFilters) => {
    try {
      setLoading(true);
      setActiveFilters(selectedFilters);

      // Helper function to convert array to comma-separated string
      const arrayToString = (arr) => {
        if (Array.isArray(arr) && arr.length > 0) {
          return arr.join(',');
        }
        return '';
      };

      // Transform filters to match the new advanced API
      const advancedFilters = {
        title: jobTitle || '',
        location: location || '',
        work_mode: arrayToString(selectedFilters.workMode),
        employment_type: arrayToString(selectedFilters.jobType),
        experience_level: arrayToString(selectedFilters.experienceLevel),
        min_salary: selectedFilters.minSalary || '',
        max_salary: selectedFilters.maxSalary || '',
        category: arrayToString(selectedFilters.category),
        gender: selectedFilters.gender || '',
        is_part_time: selectedFilters.isPartTime || false,
        is_flexible: selectedFilters.isFlexible || false,
        has_incentives: selectedFilters.hasIncentives || false,
        page: 1,
        limit: 20,
      };

      // Use advanced filtering API
      const results = await filterJobsAdvanced(advancedFilters);

      setJobs(results);
    } catch (error) {
      // Fallback to basic search if advanced filtering fails
      try {
        const fallbackResults = jobTitle || location
          ? await searchJobs(jobTitle, location)
          : await getAllJobs(1);
        setJobs(fallbackResults);
      } catch (fallbackError) {
        setJobs([]);
      }
    } finally {
      setLoading(false);
      setFiltersVisible(false);
    }
  };

  useEffect(() => {
    fetchJobs(true); // Always fetch jobs on mount with force refresh
  }, []);

  // Simple refresh when tab is focused - this will sync applied jobs
  useFocusEffect(
    useCallback(() => {
      refreshAppliedJobs(); // Refresh applied jobs when user switches to this tab
    }, [refreshAppliedJobs])
  );

  // Listen for job application events
  useEffect(() => {
    const handleApplicationEvent = () => {
      refreshAppliedJobs();
    };

    const handleStatusUpdate = (data) => {
      // Refresh applied jobs to update button states with a delay to avoid render conflicts
      setTimeout(() => {
        refreshAppliedJobs();
      }, 100);
    };

    const unsubscribeApplication = eventEmitter.on(JOB_EVENTS.APPLICATION_SUBMITTED, handleApplicationEvent);
    const unsubscribeStatus = eventEmitter.on(JOB_EVENTS.STATUS_UPDATED, handleStatusUpdate);
    
    return () => {
      unsubscribeApplication();
      unsubscribeStatus();
    };
  }, [refreshAppliedJobs]);

  // Debounced search effect
  useEffect(() => {
    // Clear existing timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
      setSearchTimeout(null);
    }

    const trimmedTitle = jobTitle?.trim();
    const trimmedLocation = location?.trim();

    // If both fields are empty and we've searched before, reset to all jobs
    if (!trimmedTitle && !trimmedLocation && hasSearched) {
      setHasSearched(false);
      fetchJobs();
      return;
    }

    // Don't search if both fields are empty and we haven't searched yet
    if (!trimmedTitle && !trimmedLocation) {
      return;
    }

    // Debounce the search to avoid too many API calls
    const timeoutId = setTimeout(() => {
      setHasSearched(true);
      fetchJobs();
    }, 800); // Increased to 800ms for better debouncing

    setSearchTimeout(timeoutId);

    return () => {
      if (timeoutId) {
        clearTimeout(timeoutId);
      }
    };
  }, [jobTitle, location]); // Removed fetchJobs and loading from dependencies

  const handleJobPress = async (job) => {
    try {
      // Show loading state
      setLoading(true);
      
      // Fetch detailed job information using job ID
      const detailedJob = await getJobById(job.id);
      
      setSelectedJob(detailedJob);
      setShowJobDetails(true);
    } catch (error) {
      console.error('Error fetching job details:', error);
      // Still show basic job details if detailed fetch fails
      setSelectedJob(job);
      setShowJobDetails(true);
    } finally {
      setLoading(false);
    }
  };

  const handleCloseJobDetails = () => {
    setShowJobDetails(false);
    setSelectedJob(null);
  };



  const handleSearch = () => {
    setSearchCollapsed(true);
    setHasSearched(true);
    // Clear any pending timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
      setSearchTimeout(null);
    }
    fetchJobs(true); // Force immediate search
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    Object.entries(activeFilters).forEach(([, value]) => {
      if (Array.isArray(value) && value.length > 0) {
        count++;
      } else if (typeof value === 'string' && value !== '') {
        count++;
      } else if (typeof value === 'boolean' && value === true) {
        count++;
      }
    });
    return count;
  };

  const handleMapViewPress = () => {
    console.log('Opening map view with', jobs.length, 'jobs');
    setShowMapView(true);
  };



  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Clear current filters and search
      setActiveFilters({});
      setJobTitle('');
      setLocation('');
      setSearchCollapsed(false);
      setHasSearched(false);

      // Clear any pending timeout
      if (searchTimeout) {
        clearTimeout(searchTimeout);
        setSearchTimeout(null);
      }

      // Fetch fresh jobs
      await fetchJobs(true);
    } catch (error) {
      // Silent error handling for production
    } finally {
      setRefreshing(false);
    }
  };





  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background.secondary, paddingHorizontal: 16, paddingVertical: 16 }}>
      <SearchBarSection
        jobTitle={jobTitle}
        location={location}
        onChangeJobTitle={setJobTitle}
        onChangeLocation={setLocation}
        onFilterPress={() => setFiltersVisible(true)}
        onSearch={handleSearch}
        isCollapsed={searchCollapsed}
        activeFiltersCount={getActiveFiltersCount()}
      />

      {/* Top Bar - Filter and View Toggle */}
   

      {/* Job Results Header */}
      <JobResultsHeader
        jobCount={jobs.length}
        searchTerm={jobTitle}
        location={location}
        onMapViewPress={handleMapViewPress}
        showMapView={showMapView}
      />

      {/* Job List */}
      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => item.id?.toString() ?? index.toString()}
          renderItem={({ item }) => (
            <JobCard
              job={item}
              onJobPress={handleJobPress}
            />
          )}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={filtersVisible}
        onClose={() => setFiltersVisible(false)}
        onApply={applyFilterHandler}
        initialFilters={activeFilters}
      />

      {/* Job Map Modal */}
      <JobMapModal
        visible={showMapView}
        onClose={() => setShowMapView(false)}
        jobs={jobs}
        onJobPress={handleJobPress}
      />

      {/* Job Details Modal */}
      <JobDetailsModal
        visible={showJobDetails}
        job={selectedJob}
        onClose={handleCloseJobDetails}
        profileData={profileData}
      />


    </View>
  );
}
