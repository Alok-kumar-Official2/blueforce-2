// Custom hook for job search functionality
import { useState, useEffect, useCallback } from 'react';
import { debounce } from '../utils/helpers';

export const useJobSearch = (initialQuery = '', searchDelay = 500) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    location: '',
    employmentType: '',
    salaryRange: { min: 0, max: 0 },
    company: '',
  });

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (searchQuery, searchFilters) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // TODO: Replace with actual API call
        const mockResults = await mockJobSearch(searchQuery, searchFilters);
        setResults(mockResults);
      } catch (err) {
        setError(err.message);
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, searchDelay),
    [searchDelay]
  );

  // Effect to trigger search when query or filters change
  useEffect(() => {
    debouncedSearch(query, filters);
  }, [query, filters, debouncedSearch]);

  const updateQuery = useCallback((newQuery) => {
    setQuery(newQuery);
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearSearch = useCallback(() => {
    setQuery('');
    setResults([]);
    setError(null);
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      location: '',
      employmentType: '',
      salaryRange: { min: 0, max: 0 },
      company: '',
    });
  }, []);

  return {
    query,
    results,
    loading,
    error,
    filters,
    updateQuery,
    updateFilters,
    clearSearch,
    clearFilters,
  };
};

// Mock search function - replace with actual API call
const mockJobSearch = async (query, filters) => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock data
  const mockJobs = [
    {
      id: 1,
      title: 'Software Engineer',
      organisation: { name: 'Tech Corp' },
      location: { city: 'San Francisco', region: 'CA' },
      employment_type: { label: 'Full-time' },
      salary: 120000,
    },
    {
      id: 2,
      title: 'Product Manager',
      organisation: { name: 'Innovation Inc' },
      location: { city: 'New York', region: 'NY' },
      employment_type: { label: 'Full-time' },
      salary: 130000,
    },
  ];

  // Simple filtering based on query
  return mockJobs.filter(job => 
    job.title.toLowerCase().includes(query.toLowerCase()) ||
    job.organisation.name.toLowerCase().includes(query.toLowerCase())
  );
};

export default useJobSearch;
