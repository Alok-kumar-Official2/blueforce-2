// Search Results component
import { Text, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
import JobList from '../job/JobList';

const SearchResults = ({ 
  results = [], 
  loading = false,
  searchQuery = '',
  onJobPress,
  onRefresh,
  refreshing = false,
  className = '' 
}) => {
  const getEmptyMessage = () => {
    if (searchQuery.trim()) {
      return `No jobs found for "${searchQuery}"`;
    }
    return 'Start searching to see results';
  };

  const getResultsCount = () => {
    if (loading) return '';
    if (results.length === 0) return '';
    
    const count = results.length;
    const jobText = count === 1 ? 'job' : 'jobs';
    return `${count} ${jobText} found`;
  };

  return (
    <View className={`flex-1 ${className}`}>
      {/* Results header */}
      {searchQuery.trim() && !loading && (
        <View style={{ backgroundColor: COLORS.background.secondary }} className="px-4 py-2">
          <Text style={{ color: COLORS.text.secondary }} className="text-sm">
            {getResultsCount()}
            {searchQuery && ` for "${searchQuery}"`}
          </Text>
        </View>
      )}

      {/* Results list */}
      <JobList
        jobs={results}
        loading={loading}
        onJobPress={onJobPress}
        onRefresh={onRefresh}
        refreshing={refreshing}
        emptyMessage={getEmptyMessage()}
        className="flex-1"
      />
    </View>
  );
};

export default SearchResults;
