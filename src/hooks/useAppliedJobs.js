// Hook for managing applied jobs
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';
import { applyForJob, getAppliedJobs, withdrawApplication } from '../services/api/jobApplicationApi';
import { eventEmitter, JOB_EVENTS } from '../utils/eventEmitter';

// Cache configuration
const CACHE_KEY = 'applied_jobs_cache';
const CACHE_DURATION = 2 * 60 * 1000; // 2 minutes cache duration

export const useAppliedJobs = () => {
  const { token, loading: authLoading, user } = useAuth();
  const [appliedJobs, setAppliedJobs] = useState([]);
  const [appliedJobsMap, setAppliedJobsMap] = useState(new Map());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0
  });
  const [refreshing, setRefreshing] = useState(false);

  // Fetch applied jobs with caching
  const fetchAppliedJobs = useCallback(async (params = {}) => {
    // Don't fetch if authentication is still loading or user is not authenticated
    if (authLoading || !token) {
      return;
    }

    try {
      // Don't show loading for silent refreshes
      if (!params.silent) {
        setLoading(true);
      }
      setError(null);

      // Try to get cached data if this is an initial load (page 1)
      if (params.page === 1 && !params.force) {
        try {
          const cachedData = await AsyncStorage.getItem(CACHE_KEY);
          if (cachedData) {
            const { data, timestamp, paginationData } = JSON.parse(cachedData);
            if (Date.now() - timestamp < CACHE_DURATION) {
              setAppliedJobs(data);
              if (paginationData) setPagination(paginationData);
              setLoading(false);
              setRefreshing(false);
              return;
            }
          }
        } catch (cacheError) {
          console.warn('Cache read error:', cacheError);
        }
      }

      const response = await getAppliedJobs(params);

      // Simplified response handling
      const jobsData = Array.isArray(response.data) ? response.data 
                    : Array.isArray(response) ? response 
                    : response?.success && Array.isArray(response.data) ? response.data 
                    : [];

      const paginationData = response.pagination || null;

      if (params.page > 1) {
        // Append for pagination
        setAppliedJobs(prev => [...prev, ...jobsData]);
      } else {
        // Replace for refresh or initial load
        if (params.force) {
          // Force refresh - replace everything with server data
          setAppliedJobs(jobsData);
        } else {
          // Normal refresh - preserve optimistic updates and detect status changes
          setAppliedJobs(prev => {
            // Keep any optimistic updates
            const optimisticUpdates = prev.filter(job => job.isOptimistic);
            // Combine server data with optimistic updates
            const serverJobIds = new Set(jobsData.map(job => job.job?.id || job.id));
            const filteredOptimistic = optimisticUpdates.filter(
              optimistic => !serverJobIds.has(optimistic.job?.id)
            );
            
            // Check for status changes and emit events
            const prevJobsMap = new Map(prev.map(job => [job.job?.id || job.id, job.status]));
            jobsData.forEach(newJob => {
              const jobId = newJob.job?.id || newJob.id;
              const oldStatus = prevJobsMap.get(jobId);
              const newStatus = newJob.status;
              
              if (oldStatus && oldStatus !== newStatus) {
                eventEmitter.emit(JOB_EVENTS.STATUS_UPDATED, {
                  jobId,
                  oldStatus,
                  newStatus,
                  job: newJob
                });
              }
            });
            
            return [...filteredOptimistic, ...jobsData];
          });
        }
        // Update cache for initial loads
        try {
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
            data: jobsData,
            paginationData,
            timestamp: Date.now()
          }));
        } catch (cacheError) {
          console.warn('Cache write error:', cacheError);
        }
      }

      if (paginationData) {
        setPagination(paginationData);
      }

    } catch (err) {
      setError(err.message || 'Failed to fetch applied jobs');
      setAppliedJobs([]);
    } finally {
      if (!params.silent) {
        setLoading(false);
      }
      setRefreshing(false);
    }
  }, [authLoading, token]);

  // Apply for a job - optimized with optimistic updates and event emission
  const submitJobApplication = useCallback(async (jobId, coverLetter, jobDetails = null) => {
    if (authLoading || !token) {
      throw new Error('Authentication required');
    }

    let retryCount = 0;
    const maxRetries = 3;

    try {
      setError(null);
      
      // Create optimistic update with complete job details
      const optimisticApplication = {
        id: `temp_${jobId}_${Date.now()}`, // Temporary ID for optimistic update
        job: {
          id: jobId,
          title: jobDetails?.title || 'Unknown Position',
          company: {
            name: jobDetails?.company?.name || jobDetails?.organisation?.name || 'Unknown Company',
            ...jobDetails?.company
          },
          company_name: jobDetails?.company?.name || jobDetails?.organisation?.name || 'Unknown Company',
          location: jobDetails?.location || 'Unknown Location',
          salary: jobDetails?.salary || null,
          employment_type: jobDetails?.employment_type || null,
          description: jobDetails?.description || '',
          requirements: jobDetails?.requirements || '',
          published_at: jobDetails?.published_at || jobDetails?.created_at,
          ...jobDetails
        },
        status: 'pending',
        created_at: new Date().toISOString(),
        isOptimistic: true
      };

      // Optimistically update both the jobs list and map
      setAppliedJobs(prev => [optimisticApplication, ...prev]);
      setAppliedJobsMap(prev => {
        const newMap = new Map(prev);
        newMap.set(String(jobId), true);
        return newMap;
      });
      
      // Emit optimistic update event for immediate UI feedback
      eventEmitter.emit(JOB_EVENTS.APPLICATION_SUBMITTED, { 
        jobId, 
        application: optimisticApplication,
        isSuccess: true,
        isOptimistic: true
      });
      
      // Apply for the job with retry logic
      let response;
      while (retryCount < maxRetries) {
        try {
          response = await applyForJob(jobId, coverLetter);
          break;
        } catch (error) {
          retryCount++;
          if (retryCount === maxRetries) throw error;
          await new Promise(resolve => setTimeout(resolve, 1000 * retryCount));
        }
      }

      // Remove optimistic update and add real data
      let actualApplication = response.data || response;
      
      // Ensure the actual application has complete job details
      if (jobDetails) {
        actualApplication = {
          ...actualApplication,
          job: {
            ...actualApplication.job,
            id: jobId,
            title: jobDetails.title || actualApplication.job?.title || 'Unknown Position',
            company: {
              name: jobDetails.company?.name || jobDetails.organisation?.name || actualApplication.job?.company?.name || 'Unknown Company',
              ...jobDetails.company,
              ...actualApplication.job?.company
            },
            company_name: jobDetails.company?.name || jobDetails.organisation?.name || actualApplication.job?.company_name || 'Unknown Company',
            location: jobDetails.location || actualApplication.job?.location || 'Unknown Location',
            salary: jobDetails.salary || actualApplication.job?.salary || null,
            employment_type: jobDetails.employment_type || actualApplication.job?.employment_type || null,
            description: jobDetails.description || actualApplication.job?.description || '',
            requirements: jobDetails.requirements || actualApplication.job?.requirements || '',
            published_at: jobDetails.published_at || jobDetails.created_at || actualApplication.job?.published_at,
            ...jobDetails
          }
        };
      }
      
      setAppliedJobs(prev => {
        // Find the optimistic update for this job to preserve its data
        const optimisticUpdate = prev.find(app => 
          app.isOptimistic && app.job?.id === jobId
        );
        
        // If we had an optimistic update, merge its job data with the actual response
        if (optimisticUpdate && optimisticUpdate.job) {
          actualApplication = {
            ...actualApplication,
            job: {
              ...optimisticUpdate.job, // Preserve all job details from optimistic update
              ...actualApplication.job, // Override with any data from server
              id: jobId // Ensure ID is correct
            }
          };
        }
        
        // Remove the optimistic update for this specific job
        const filteredJobs = prev.filter(app => 
          !app.isOptimistic || 
          app.job?.id !== jobId
        );
        
        const newJobs = [
          actualApplication,
          ...filteredJobs
        ];
        
        // Update map again to ensure consistency with actual data
        setAppliedJobsMap(prev => {
          const newMap = new Map(prev);
          newMap.set(String(jobId), true);
          return newMap;
        });
        
      // Notify all components of the successful application
      eventEmitter.emit(JOB_EVENTS.APPLICATION_SUBMITTED, { 
        jobId, 
        application: actualApplication,
        isSuccess: true 
      });
      return newJobs;
    });

    // Immediately fetch fresh data from server to ensure we have complete job details
    setTimeout(() => {
      fetchAppliedJobs({ page: 1, force: true });
    }, 1000);      // Update cache immediately
      try {
        const cachedData = await AsyncStorage.getItem(CACHE_KEY);
        if (cachedData) {
          const { data, timestamp } = JSON.parse(cachedData);
          await AsyncStorage.setItem(CACHE_KEY, JSON.stringify({
            data: [actualApplication, ...data],
            timestamp
          }));
        }
      } catch (cacheError) {
        console.warn('Cache update error:', cacheError);
      }

      return response;
    } catch (err) {
      // Remove optimistic update on error and notify components
      setAppliedJobs(prev => {
        const newJobs = prev.filter(app => !app.isOptimistic);
        return newJobs;
      });

      // Remove from applied jobs map on error
      setAppliedJobsMap(prev => {
        const newMap = new Map(prev);
        newMap.delete(String(jobId));
        return newMap;
      });

      eventEmitter.emit(JOB_EVENTS.APPLICATION_SUBMITTED, { 
        jobId, 
        error: err.message || 'Failed to apply for job',
        isSuccess: false 
      });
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

  // Check if a job is already applied - optimized with Map lookup
  const isJobApplied = useCallback((jobId) => {
    if (!jobId) return false;
    return appliedJobsMap.has(String(jobId));
  }, [appliedJobsMap]);

  // Update appliedJobsMap when appliedJobs changes
  useEffect(() => {
    const newMap = new Map();
    appliedJobs.forEach(app => {
      const jobId = app?.job?.id || app?.jobId || app?.job_id || app?.id;
      if (jobId) newMap.set(String(jobId), true);
    });
    setAppliedJobsMap(newMap);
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
        return true;
      }

      await withdrawApplication(applicationId);

      // Remove the withdrawn application from the list immediately
      setAppliedJobs(prev => {
        const filtered = prev.filter(app => app.id !== applicationId);
        return filtered;
      });

      return true;
    } catch (err) {

      // If it's already withdrawn, just remove it from the list
      if (err.message?.includes('already withdrawn')) {
        setAppliedJobs(prev => prev.filter(app => app.id !== applicationId));
        return true;
      }

      setError(err.message || 'Failed to withdraw application');
      throw err;
    }
  }, [appliedJobs, authLoading, token]);

  // Listen for job application events from other components
  useEffect(() => {
    const unsubscribeSubmit = eventEmitter.on(JOB_EVENTS.APPLICATION_SUBMITTED, ({ jobId, application, isSuccess }) => {
      if (isSuccess) {
        setAppliedJobsMap(prev => {
          const newMap = new Map(prev);
          newMap.set(String(jobId), true);
          return newMap;
        });
      }
    });

    const unsubscribeWithdraw = eventEmitter.on(JOB_EVENTS.APPLICATION_WITHDRAWN, ({ jobId }) => {
      setAppliedJobsMap(prev => {
        const newMap = new Map(prev);
        newMap.delete(String(jobId));
        return newMap;
      });
    });

    return () => {
      unsubscribeSubmit();
      unsubscribeWithdraw();
    };
  }, []);

  // Initial load - only when authentication is ready and user is authenticated
  // Add delay for fresh logins to ensure token is properly saved
  useEffect(() => {
    if (!authLoading && token) {
      // If user just logged in (has loginTimestamp), add delay
      if (user?.loginTimestamp && Date.now() - user.loginTimestamp < 10000) {
        const timer = setTimeout(() => {
          fetchAppliedJobs();
        }, 2000); // 2 second delay for fresh logins

        return () => clearTimeout(timer);
      } else {
        fetchAppliedJobs();
      }
    }
  }, [fetchAppliedJobs, authLoading, token, user?.loginTimestamp]);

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
    appliedJobsMap, // Expose the map directly
    hasMore: pagination.page < pagination.totalPages
  };
};
