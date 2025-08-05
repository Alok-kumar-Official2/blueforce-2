// Custom hook for job search functionality with Elasticsearch
import { useCallback, useEffect, useState } from 'react';
import { debounce } from '../utils/helpers';

export const useJobSearch = (initialQuery = '', searchDelay = 500) => {
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [aggregations, setAggregations] = useState({});
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [filters, setFilters] = useState({
    location: '',
    jobType: [],
    salaryRange: { min: 0, max: 0 },
    experience: '',
    skills: [],
    company: '',
    datePosted: '',
    sortBy: 'relevance',
    sortOrder: 'desc'
  });

  // Import search functions dynamically to avoid IDE auto-removal
  const { searchJobs, getSearchSuggestions, saveSearchQuery } = require('../services/api/searchApi');

  // Debounced search function using Elasticsearch
  const debouncedSearch = useCallback(
    debounce(async (searchQuery, searchFilters) => {
      if (!searchQuery.trim()) {
        setResults([]);
        setTotalResults(0);
        setAggregations({});
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Prepare search parameters for Elasticsearch
        const searchParams = {
          query: searchQuery,
          location: searchFilters.location,
          jobType: searchFilters.jobType,
          salaryRange: searchFilters.salaryRange,
          experience: searchFilters.experience,
          skills: searchFilters.skills,
          company: searchFilters.company,
          datePosted: searchFilters.datePosted,
          sortBy: searchFilters.sortBy,
          sortOrder: searchFilters.sortOrder,
          page: 1,
          limit: 10
        };

        const response = await searchJobs(searchParams);

        if (response.success) {
          setResults(response.data.hits || []);
          setTotalResults(response.data.total || 0);
          setAggregations(response.data.aggregations || {});
          setCurrentPage(1);
          setHasMore((response.data.hits || []).length === 10);

          // Save search query for analytics
          if (searchQuery) {
            saveSearchQuery(searchQuery, searchFilters, response.data.total || 0);
          }
        } else {
          throw new Error(response.message || 'Search failed');
        }
      } catch (err) {
        console.error('Search error:', err);
        setError(err.message || 'Failed to search jobs');
        setResults([]);
        setTotalResults(0);
        setAggregations({});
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
      jobType: [],
      salaryRange: { min: 0, max: 0 },
      experience: '',
      skills: [],
      company: '',
      datePosted: '',
      sortBy: 'relevance',
      sortOrder: 'desc'
    });
  }, []);

  // Get search suggestions
  const getSuggestions = useCallback(async (searchQuery) => {
    if (!searchQuery || searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }

    try {
      const response = await getSearchSuggestions(searchQuery, 'jobs');
      if (response.success) {
        setSuggestions(response.data || []);
      }
    } catch (err) {
      console.error('Suggestions error:', err);
      setSuggestions([]);
    }
  }, []);

  // Load more results (pagination)
  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;

    try {
      setLoading(true);
      const nextPage = currentPage + 1;

      const searchParams = {
        query,
        ...filters,
        page: nextPage,
        limit: 10
      };

      const response = await searchJobs(searchParams);

      if (response.success) {
        const newResults = response.data.hits || [];
        setResults(prev => [...prev, ...newResults]);
        setCurrentPage(nextPage);
        setHasMore(newResults.length === 10);
      }
    } catch (err) {
      console.error('Load more error:', err);
    } finally {
      setLoading(false);
    }
  }, [loading, hasMore, currentPage, query, filters]);

  return {
    query,
    results,
    loading,
    error,
    filters,
    suggestions,
    aggregations,
    totalResults,
    currentPage,
    hasMore,
    updateQuery,
    updateFilters,
    clearSearch,
    clearFilters,
    getSuggestions,
    loadMore,
  };
};

export default useJobSearch;
