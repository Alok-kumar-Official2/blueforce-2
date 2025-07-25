// Hook for managing applied jobs
import { useCallback, useEffect, useState } from 'react';
import { applyForJob, getAppliedJobs } from '../services/api/jobApplicationApi';

export const useAppliedJobs = () => {
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [refreshing, setRefreshing] = useState(false);

  // Fetch applied jobs
  const fetchAppliedJobs = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await getAppliedJobs(params);
      
      if (response && response.data) {
        if (params.page > 1) {
          // Append for pagination
          setAppliedJobs(prev => [...prev, ...response.data]);
        } else {
          // Replace for refresh or initial load
          setAppliedJobs(response.data);
        }
        
        if (response.pagination) {
          setPagination(response.pagination);
        }
      }
    } catch (err) {
      console.error('Error fetching applied jobs:', err);
      setError(err.message || 'Failed to fetch applied jobs');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Apply for a job
  const submitJobApplication = useCallback(async (applicationData) => {
    try {
      setError(null);
      const response = await applyForJob(applicationData);

      // Refresh applied jobs to show the new application
      await fetchAppliedJobs({ page: 1 });

      return response;
    } catch (err) {
      setError(err.message || 'Failed to apply for job');
      throw err;
    }
  }, [fetchAppliedJobs]);

  // Refresh applied jobs
  const refreshAppliedJobs = useCallback(async () => {
    setRefreshing(true);
    await fetchAppliedJobs({ page: 1 });
  }, [fetchAppliedJobs]);

  // Load more applied jobs (pagination)
  const loadMoreAppliedJobs = useCallback(async () => {
    if (pagination.page < pagination.totalPages && !loading) {
      await fetchAppliedJobs({ page: pagination.page + 1 });
    }
  }, [fetchAppliedJobs, pagination, loading]);

  // Check if a job is already applied
  const isJobApplied = useCallback((jobId) => {
    return appliedJobs.some(application => application.job.id === jobId);
  }, [appliedJobs]);

  // Get application for a specific job
  const getApplicationForJob = useCallback((jobId) => {
    return appliedJobs.find(application => application.job.id === jobId);
  }, [appliedJobs]);

  // Initial load
  useEffect(() => {
    fetchAppliedJobs();
  }, [fetchAppliedJobs]);

  return {
    appliedJobs,
    loading,
    error,
    pagination,
    refreshing,
    fetchAppliedJobs,
    submitJobApplication,
    refreshAppliedJobs,
    loadMoreAppliedJobs,
    isJobApplied,
    getApplicationForJob,
    hasMore: pagination.page < pagination.totalPages
  };
};
