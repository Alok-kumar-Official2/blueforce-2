// Hook for managing applied jobs
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { applyForJob, getAppliedJobs, withdrawApplication } from '../services/api/jobApplicationApi';

export const useAppliedJobs = () => {
  const { token, loading: authLoading } = useAuth();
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
    // Don't fetch if authentication is still loading or user is not authenticated
    if (authLoading || !token) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const response = await getAppliedJobs(params);

      // Handle different response structures
      let jobsData = [];
      let paginationData = null;

      if (response) {
        // Check if response has data property
        if (response.data && Array.isArray(response.data)) {
          jobsData = response.data;
          paginationData = response.pagination;
        }
        // Check if response is directly an array
        else if (Array.isArray(response)) {
          jobsData = response;
        }
        // Check if response has success property
        else if (response.success && response.data) {
          jobsData = Array.isArray(response.data) ? response.data : [];
          paginationData = response.pagination;
        }
      }

      if (params.page > 1) {
        // Append for pagination
        setAppliedJobs(prev => [...prev, ...jobsData]);
      } else {
        // Replace for refresh or initial load
        setAppliedJobs(jobsData);
      }

      if (paginationData) {
        setPagination(paginationData);
      }

    } catch (err) {
      console.error('Error fetching applied jobs:', err);
      setError(err.message || 'Failed to fetch applied jobs');
      // Set empty array on error to prevent UI issues
      setAppliedJobs([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [authLoading, token]);

  // Apply for a job
  const submitJobApplication = useCallback(async (jobId, coverLetter) => {
    if (authLoading || !token) {
      throw new Error('Authentication required');
    }

    try {
      setError(null);
      const response = await applyForJob(jobId, coverLetter);

      // Refresh applied jobs to show the new application
      await fetchAppliedJobs({ page: 1 });

      return response;
    } catch (err) {
      setError(err.message || 'Failed to apply for job');
      throw err;
    }
  }, [fetchAppliedJobs, authLoading, token]);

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

  // Withdraw application
  const withdrawJobApplication = useCallback(async (applicationId) => {
    if (authLoading || !token) {
      throw new Error('Authentication required');
    }

    try {
      setError(null);

      // Check if application is already withdrawn
      const existingApp = appliedJobs.find(app => app.id === applicationId);
      if (!existingApp) {
        console.log('Application not found in current list, may already be withdrawn');
        return true;
      }

      console.log('Withdrawing application via hook:', applicationId);
      await withdrawApplication(applicationId);

      // Remove the withdrawn application from the list immediately
      setAppliedJobs(prev => {
        const filtered = prev.filter(app => app.id !== applicationId);
        console.log('Removed application from list. Remaining:', filtered.length);
        return filtered;
      });

      return true;
    } catch (err) {
      console.error('withdrawJobApplication error:', err);

      // If it's already withdrawn, just remove it from the list
      if (err.message?.includes('already withdrawn')) {
        setAppliedJobs(prev => prev.filter(app => app.id !== applicationId));
        return true;
      }

      setError(err.message || 'Failed to withdraw application');
      throw err;
    }
  }, [appliedJobs, authLoading, token]);

  // Initial load - only when authentication is ready and user is authenticated
  useEffect(() => {
    if (!authLoading && token) {
      fetchAppliedJobs();
    }
  }, [fetchAppliedJobs, authLoading, token]);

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
    withdrawJobApplication,
    isJobApplied,
    getApplicationForJob,
    hasMore: pagination.page < pagination.totalPages
  };
};
