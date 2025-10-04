import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../../constant/colors';
import CandidateDetailsModal from '../../src/components/employer/CandidateDetailsModal';
import JobseekerCard from '../../src/components/employer/JobseekerCard';
import JobseekerFilterModal from '../../src/components/employer/JobseekerFilterModal';
import { searchJobseekers } from '../../src/services/api/employerJobseekerApi';

const EmployerSearch = () => {
  const [searchQuery, setSearchQuery] = useState('');

  // New state for jobseeker search
  const [jobseekers, setJobseekers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [activeFilters, setActiveFilters] = useState({});
  const [page, setPage] = useState(1);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  // Load initial data
  useEffect(() => {
    loadJobseekers();

    // Cleanup timeout on unmount
    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, []);

  const performSearch = async (queryText, resetPage = true) => {
    try {
      setLoading(true);
      const currentPage = resetPage ? 1 : page;

      const searchFilters = {
        ...activeFilters,
      };

      // Add search query to appropriate fields only if there's a search query
      if (queryText && queryText.trim()) {
        const query = queryText.trim();
        // Try to determine if it's a location or skill/role search
        if (query.toLowerCase().includes('remote') ||
            query.toLowerCase().includes('bangalore') ||
            query.toLowerCase().includes('mumbai') ||
            query.toLowerCase().includes('delhi') ||
            query.toLowerCase().includes('hyderabad') ||
            query.toLowerCase().includes('pune') ||
            query.toLowerCase().includes('chennai')) {
          searchFilters.current_location = query;
        } else {
          // For skills and job titles
          searchFilters.headline = query;
          searchFilters.skills = query;
        }
      }
      // If no search query, show all candidates (don't add any search filters)


      const response = await searchJobseekers(searchFilters, currentPage, 10);

      if (resetPage) {
        setJobseekers(response.data || []);
        setPage(2);
      } else {
        // Filter out duplicates before adding new data
        const existingIds = new Set(jobseekers.map(js => js.user_id_fk || js.id));
        const newJobseekers = (response.data || []).filter(js => !existingIds.has(js.user_id_fk || js.id));
        setJobseekers(prev => [...prev, ...newJobseekers]);
        setPage(prev => prev + 1);
      }

      setHasMore((response.data?.length || 0) === 10);
    } catch (error) {
      Alert.alert('Error', 'Failed to load jobseekers. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadJobseekers = async (resetPage = true) => {
    return performSearch(searchQuery, resetPage);
  };

  const handleSearchInput = (text) => {
    setSearchQuery(text);

    // Clear any existing timeout
    clearTimeout(searchTimeout.current);

    // If input is empty, immediately show all candidates
    if (!text || text.trim() === '') {
      performSearch('', true);
      return;
    }

    // For non-empty input, debounce search - wait 500ms after user stops typing
    // Capture the current text value to avoid stale closure issues
    const currentQuery = text;
    searchTimeout.current = setTimeout(() => {
      performSearch(currentQuery, true);
    }, 500);
  };

  const searchTimeout = useRef(null);

  const handleRefresh = () => {
    setRefreshing(true);
    loadJobseekers(true);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      loadJobseekers(false);
    }
  };

  const handleFilterApply = async (filters) => {
    setActiveFilters(filters);
    // Immediately trigger search with new filters
    await loadJobseekers(true);
  };

  const handleContactJobseeker = () => {
    Alert.alert(
      'Contact Jobseeker',
      'This feature will be available soon. You can send messages and job invitations to candidates.',
      [{ text: 'OK' }]
    );
  };

  const handleViewDetails = (candidateId) => {
    // View details for candidate
    setSelectedCandidateId(candidateId);
    setDetailsModalVisible(true);
  };

  const handleCloseDetails = () => {
    setDetailsModalVisible(false);
    setSelectedCandidateId(null);
  };

  return (
    <View style={styles.container}>
      {/* Search Section */}
      <View style={styles.searchSection}>
        {/* Search Row with Search Input and Filter Button */}
        <View style={styles.searchRow}>
          <View style={styles.searchContainer}>
            <Ionicons name="search" size={16} color="#999" style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by skills, role, keywords, location..."
              value={searchQuery}
              onChangeText={handleSearchInput}
              returnKeyType="search"
            />
          </View>
          <TouchableOpacity
            style={[styles.filterButton, Object.keys(activeFilters).length > 0 && styles.activeFilterButton]}
            onPress={() => setFilterModalVisible(true)}
          >
            <Ionicons name="filter" size={20} color={Object.keys(activeFilters).length > 0 ? "#FFFFFF" : COLORS.primary} />
            {Object.keys(activeFilters).length > 0 && (
              <View style={styles.filterBadge}>
                <Text style={styles.filterBadgeText}>{Object.keys(activeFilters).length}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Jobseekers List */}
      {loading && jobseekers.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Searching for candidates...</Text>
        </View>
      ) : (
        <FlatList
          data={jobseekers}
          keyExtractor={(item, index) => `${item.user_id_fk || item.id || index}-${index}`}
          renderItem={({ item }) => (
            <JobseekerCard
              jobseeker={item}
              onPress={() => {}}
              onContact={handleContactJobseeker}
              onViewDetails={handleViewDetails}
            />
          )}
          contentContainerStyle={{ paddingTop: 0 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[COLORS.primary]}
              tintColor={COLORS.primary}
            />
          }
          onEndReached={handleLoadMore}
          onEndReachedThreshold={0.1}
          ListFooterComponent={() => {
            if (loading && jobseekers.length > 0) {
              return (
                <View style={styles.loadingFooter}>
                  <ActivityIndicator size="small" color={COLORS.primary} />
                </View>
              );
            }
            return null;
          }}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="people-outline" size={64} color="#CCC" />
              <Text style={styles.emptyTitle}>No candidates found</Text>
              <Text style={styles.emptySubtitle}>
                Try adjusting your search criteria or filters
              </Text>
            </View>
          )}
        />
      )}

      {/* Filter Modal */}
      <JobseekerFilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleFilterApply}
        initialFilters={activeFilters}
      />

      <CandidateDetailsModal
        visible={detailsModalVisible}
        onClose={handleCloseDetails}
        candidateId={selectedCandidateId}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  searchSection: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 6,
    marginBottom: 0,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
  },
  searchIcon: {
    marginRight: 6,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 15,
    color: '#333',
  },
  buttonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchButton: {
    flex: 1,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: 14,
    alignItems: 'center',
  },
  searchButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  filterButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 10,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    position: 'relative',
    minWidth: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeFilterButton: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  filterBadge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF4444',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  resultsCount: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sortText: {
    fontSize: 14,
    color: '#666',
    marginRight: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#666',
  },
  loadingFooter: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default EmployerSearch;
