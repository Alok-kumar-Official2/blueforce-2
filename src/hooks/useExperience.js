// Custom hook for managing experience
import { useEffect, useState } from 'react';
import { addExperience, deleteExperience, getExperience, updateExperience } from '../services/experienceService';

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
      // Handle both fetch format (jobTitle) and update format (job_title)
      position: apiData.jobTitle || apiData.job_title || apiData.position || apiData.title,
      // Handle both fetch format (companyName) and update format (company_name)
      company: apiData.companyName || apiData.company_name || apiData.company,
      // Handle both fetch format (jobDescription) and update format (description)
      description: apiData.jobDescription || apiData.description,
      // Handle both formats for dates
      startDate: apiData.startDate || apiData.start_date,
      endDate: apiData.endDate || apiData.end_date,
      // Handle both formats for current status
      isCurrent: apiData.isCurrent || apiData.is_current || false,
      // Handle both fetch format (salaryIssued) and update format (monthly_salary)
      salary: apiData.salaryIssued || apiData.monthly_salary
    };
  };

  // Fetch experience from API
  const fetchExperience = async () => {
    try {
      setLoading(true);
      setError(null);

      const result = await getExperience();

      if (result.success) {
        const transformedData = (result.data || []).map(transformExperienceData);
        setExperience(transformedData);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error('Experience fetch exception:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new experience record
  const handleAddExperience = async (experienceData) => {
    try {
      setError(null);
      
      const result = await addExperience(experienceData);
      
      if (result.success) {
        // Handle the response - it might be an array
        let newExperience = result.data;
        if (Array.isArray(result.data) && result.data.length > 0) {
          newExperience = result.data[0];
        }
        
        // Transform the new experience data to match UI expectations
        const transformedExperience = transformExperienceData(newExperience);
        
        // Add the new experience to the local state
        setExperience(prevExperience => [...prevExperience, transformedExperience]);
        return { success: true, data: transformedExperience };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
      
      const result = await deleteExperience(experienceId);
      
      if (result.success) {
        // Remove experience from local state
        setExperience(prevExperience => prevExperience.filter(exp => exp.id !== experienceId));
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
      
      const result = await updateExperience(experienceId, experienceData);
      
      if (result.success) {
        // console.log('Raw experience update response:', result.data);

        // Handle the response - it might be nested under 'work_experience' key
        let updatedExperience = result.data;

        // Check if the response has nested experience data
        if (result.data.work_experience) {
          updatedExperience = result.data.work_experience;
        } else if (result.data.experience) {
          updatedExperience = result.data.experience;
        } else if (Array.isArray(result.data) && result.data.length > 0) {
          updatedExperience = result.data[0];
        }

        // console.log('Extracted updated experience data:', updatedExperience);

        // Transform the updated experience data to match UI expectations
        const transformedExperience = transformExperienceData(updatedExperience);

        // console.log('Transformed updated experience:', transformedExperience);

        // Update experience in local state
        setExperience(prevExperience => {
          const newExperience = prevExperience.map(exp =>
            exp.id === experienceId ? transformedExperience : exp
          );
          console.log('Updated experience list:', newExperience);
          return newExperience;
        });

        return { success: true, data: transformedExperience };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
