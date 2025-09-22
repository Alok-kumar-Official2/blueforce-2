// Custom hook for managing experience
import { useEffect, useState } from 'react';
import {
    createWorkExperience,
    deleteWorkExperience,
    getWorkExperience,
    updateWorkExperience
} from '../services/experienceService';

export const useExperience = () => {
  const [experience, setExperience] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Transform API response to match UI expectations
  const transformExperienceData = (apiData) => {
    // Handle null apiData
    if (!apiData) return null;

    return {
      id: apiData.id,
      // Handle both fetch format (jobTitle) and update format (job_title) - prioritize snake_case as it's more consistent
      jobTitle: apiData.job_title || apiData.jobTitle || apiData.position || apiData.title,
      companyName: apiData.company_name || apiData.companyName || apiData.company,
      jobDescription: apiData.description || apiData.jobDescription,
      startDate: apiData.start_date || apiData.startDate,
      endDate: apiData.end_date || apiData.endDate,
      isCurrent: apiData.is_current !== undefined ? apiData.is_current : (apiData.isCurrent || false),
      salaryIssued: apiData.monthly_salary || apiData.salaryIssued,
      technologiesUsed: apiData.technologies_used || apiData.technologiesUsed,
      // Keep backend format for API calls
      job_title: apiData.job_title || apiData.jobTitle,
      company_name: apiData.company_name || apiData.companyName,
      description: apiData.description || apiData.jobDescription,
      start_date: apiData.start_date || apiData.startDate,
      end_date: apiData.end_date || apiData.endDate,
      is_current: apiData.is_current !== undefined ? apiData.is_current : (apiData.isCurrent || false),
      monthly_salary: apiData.monthly_salary || apiData.salaryIssued,
      created_at: apiData.created_at,
      updated_at: apiData.updated_at
    };
  };

  // Fetch experience from API
  const fetchExperience = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getWorkExperience();

      // Handle direct API response (array of experience records)
      if (Array.isArray(result)) {
        const transformedData = result.map(transformExperienceData);
        setExperience(transformedData);
      } else if (result && Array.isArray(result.data)) {
        // Handle wrapped response if API changes
        const transformedData = result.data.map(transformExperienceData);
        setExperience(transformedData);
      } else {
        setExperience([]);
      }
    } catch (err) {
      setError(err.message);
      setExperience([]);
    } finally {
      setLoading(false);
    }
  };

  // Add a new experience record
  const handleAddExperience = async (experienceData) => {
    try {
      setError(null);
      
      const result = await createWorkExperience(experienceData);
      
      // Handle direct API response - backend returns: {message: "...", experience: {...}}
      if (result && result.message && result.experience) {
        // Transform the new experience data to match UI expectations
        const transformedExperience = transformExperienceData(result.experience);
        
        // Add the new experience to the local state
        setExperience(prevExperience => [...prevExperience, transformedExperience]);
        return { success: true, data: transformedExperience };
      } else {
        throw new Error('Failed to create experience - invalid response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete an experience record
  const handleDeleteExperience = async (experienceId) => {
    try {
      setError(null);
      
      const result = await deleteWorkExperience(experienceId);
      
      // Handle direct API response - delete returns: {message: "..."}
      if (result && result.message) {
        // Remove experience from local state
        setExperience(prevExperience => prevExperience.filter(exp => exp.id !== experienceId));
        return { success: true };
      } else {
        // Even empty response can be success for delete
        setExperience(prevExperience => prevExperience.filter(exp => exp.id !== experienceId));
        return { success: true };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Update an experience record
  const handleUpdateExperience = async (experienceId, experienceData) => {
    try {
      setError(null);

      const result = await updateWorkExperience(experienceId, experienceData);

      // Handle direct API response - backend returns: {message: "...", experience: {...}, changes: {...}}
      if (result && result.message && result.experience) {
        const updatedExperience = result.experience;
        
        // Transform the updated experience data to match UI expectations
        const transformedExperience = transformExperienceData(updatedExperience);

        // Update experience in local state
        setExperience(prevExperience => {
          const newExperience = prevExperience.map(exp =>
            exp.id === experienceId ? transformedExperience : exp
          );
          return newExperience;
        });

        return { success: true, data: transformedExperience };
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Fetch experience on component mount
  useEffect(() => {
    fetchExperience();
  }, []);

  return {
    experience,
    loading,
    error,
    fetchExperience,
    addExperience: handleAddExperience,
    deleteExperience: handleDeleteExperience,
    updateExperience: handleUpdateExperience,
    refetch: fetchExperience
  };
};
