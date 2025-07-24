import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, RefreshControl, View } from 'react-native';
import JobCard from '../../src/components/job/JobCard';
import JobDetailsModal from '../../src/components/job/JobDetailsModal';
import FilterModal from '../../src/components/search/FilterModal';
import JobResultsHeader from '../../src/components/search/JobResultsHeader';
import SearchBarSection from '../../src/components/search/SearchBarSection';
import { filterJobs, getAllJobs, searchJobs } from '../../src/services/job/JobService';

export default function SearchScreen() {
  const [jobTitle, setJobTitle] = useState('');
  const [location, setLocation] = useState('');
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filtersVisible, setFiltersVisible] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [searchCollapsed, setSearchCollapsed] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [sortBy, setSortBy] = useState('relevance');
  const [refreshing, setRefreshing] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      // If no search terms, get all jobs like the Home screen
      const results = jobTitle || location 
        ? await searchJobs(jobTitle, location)
        : await getAllJobs(1); // Use getAllJobs when no search terms
      setJobs(results);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilterHandler = async (selectedFilters) => {
    try {
      setLoading(true);
      setActiveFilters(selectedFilters);

      // Transform filters to match API expectations
      const transformedFilters = {
        posted_after: selectedFilters.datePosted || '',
        work_type: Array.isArray(selectedFilters.jobType)
          ? selectedFilters.jobType.join(',')
          : selectedFilters.jobType || '',
        work_mode: Array.isArray(selectedFilters.workMode)
          ? selectedFilters.workMode.join(',')
          : selectedFilters.workMode || '',
        industry: Array.isArray(selectedFilters.industry)
          ? selectedFilters.industry.join(',')
          : selectedFilters.industry || '',
        pay_min: selectedFilters.salary || '',
        pay_max: '', // We only have minimum salary in our filter
        department: Array.isArray(selectedFilters.experienceLevel)
          ? selectedFilters.experienceLevel.join(',')
          : selectedFilters.experienceLevel || '',
        work_shift: '', // Not used in our current filters
      };

      const results = await filterJobs(transformedFilters);
      setJobs(results);
    } catch (error) {
      // Handle error silently or show user-friendly message
    } finally {
      setLoading(false);
      setFiltersVisible(false);
    }
  };

  useEffect(() => {
    fetchJobs(); // Always fetch jobs on mount
  }, []);

  useEffect(() => {
    // Fetch jobs when search terms change
    fetchJobs();
  }, [jobTitle, location]);

  const handleJobPress = (job) => {
    setSelectedJob(job);
    setShowJobDetails(true);
  };

  const handleCloseJobDetails = () => {
    setShowJobDetails(false);
    setSelectedJob(null);
  };

  const handleApplyJob = (job) => {
    console.log('Applying for job:', job.title);
    // Here you would typically call an API to submit the application
  };

  const handleSearch = () => {
    setSearchCollapsed(true);
    fetchJobs();
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    Object.entries(activeFilters).forEach(([, value]) => {
      if (Array.isArray(value) && value.length > 0) count++;
      else if (typeof value === 'string' && value !== '') count++;
    });
    return count;
  };

  const handleSortPress = () => {
    // Cycle through sort options
    const sortOptions = ['relevance', 'date', 'salary'];
    const currentIndex = sortOptions.indexOf(sortBy);
    const nextIndex = (currentIndex + 1) % sortOptions.length;
    setSortBy(sortOptions[nextIndex]);
    // Here you would typically re-fetch jobs with new sort order
    fetchJobs();
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      // Clear current filters and search
      setActiveFilters({});
      setJobTitle('');
      setLocation('');
      setSearchCollapsed(false);

      // Fetch fresh jobs
      await fetchJobs();
    } catch (error) {
      console.error('Error refreshing:', error);
    } finally {
      setRefreshing(false);
    }
  };



  return (
    <View className="flex-1 bg-gray-100 px-4 py-4">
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
        onSortPress={handleSortPress}
        sortBy={sortBy}
      />

      {/* Job List */}
      {loading ? (
        <ActivityIndicator size="large" color="#2563eb" />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => item.id?.toString() ?? index.toString()}
          renderItem={({ item }) => <JobCard job={item} onJobPress={handleJobPress} />}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#0A66C2']}
              tintColor="#0A66C2"
            />
          }
        />
      )}

      {/* Filter Modal */}
      <FilterModal
        visible={filtersVisible}
        onClose={() => setFiltersVisible(false)}
        onApply={applyFilterHandler}
      />

      {/* Job Details Modal */}
      <JobDetailsModal
        visible={showJobDetails}
        job={selectedJob}
        onClose={handleCloseJobDetails}
        onApply={handleApplyJob}
      />
    </View>
  );
}
