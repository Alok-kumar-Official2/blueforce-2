// Custom hook for API calls
import { useState, useCallback } from 'react';
import { handleApiError, logError } from '../utils/errorHandler';

export const useApi = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const execute = useCallback(async (apiCall, options = {}) => {
    const { 
      onSuccess, 
      onError, 
      showLoading = true,
      logErrors = true 
    } = options;

    try {
      if (showLoading) setLoading(true);
      setError(null);

      const result = await apiCall();
      
      if (onSuccess) {
        onSuccess(result);
      }
      
      return result;
    } catch (err) {
      const appError = handleApiError(err);
      
      if (logErrors) {
        logError(appError, 'useApi');
      }
      
      setError(appError);
      
      if (onError) {
        onError(appError);
      }
      
      throw appError;
    } finally {
      if (showLoading) setLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    execute,
    clearError,
  };
};

// Hook for specific API endpoints
export const useApiCall = (apiFunction) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const call = useCallback(async (...args) => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await apiFunction(...args);
      setData(result);
      
      return result;
    } catch (err) {
      const appError = handleApiError(err);
      setError(appError);
      logError(appError, 'useApiCall');
      throw appError;
    } finally {
      setLoading(false);
    }
  }, [apiFunction]);

  const reset = useCallback(() => {
    setData(null);
    setError(null);
    setLoading(false);
  }, []);

  return {
    data,
    loading,
    error,
    call,
    reset,
  };
};

export default useApi;
