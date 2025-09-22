// Custom hook for managing education
import { useEffect, useState } from 'react';
import {
  createEducation as addEducation,
  deleteEducation,
  getEducation,
  updateEducation
} from '../services/educationService';

export const useEducation = () => {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Transform API response to match UI expectations
  const transformEducationData = (apiData) => {
    if (!apiData) {
      console.warn('transformEducationData received null/undefined data');
      return null;
    }
    
    return {
      id: apiData.id,
      degree: apiData.education_level || apiData.degree,
      instituteName: apiData.institution_name || apiData.instituteName,
      fieldOfStudy: apiData.field_of_study || apiData.fieldOfStudy,
      startDate: apiData.start_year?.toString() || apiData.startDate,
      endDate: apiData.end_year?.toString() || apiData.endDate,
      percentage: apiData.marks || apiData.percentage,
      isCurrent: apiData.is_current || apiData.isCurrent || false
    };
  };

  // Fetch education from API
  const fetchEducation = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await getEducation();
      
      // Handle direct API response (array of education records)
      if (Array.isArray(result)) {
        const transformedData = result.map(transformEducationData);
        setEducation(transformedData);
      } else if (result && Array.isArray(result.data)) {
        // Handle wrapped response if API changes
        const transformedData = result.data.map(transformEducationData);
        setEducation(transformedData);
      } else {
        setEducation([]);
      }
    } catch (err) {
      setError(err.message);
      setEducation([]);
    } finally {
      setLoading(false);
    }
  };

  // Add a new education record
  const handleAddEducation = async (educationData) => {
    try {
      setError(null);
      
      const result = await addEducation(educationData);
      
      // Handle direct API response - backend returns direct education object for POST
      if (result && result.id) {
        // Transform the new education data to match UI expectations
        const transformedEducation = transformEducationData(result);

        // Add the new education to the local state
        setEducation(prevEducation => [...prevEducation, transformedEducation]);
        return { success: true, data: transformedEducation };
      } else {
        console.error('Education creation failed - unexpected response format:', result);
        throw new Error('Failed to create education - invalid response format');
      }
    } catch (err) {
      console.error('Education creation error:', err);
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete an education record
  const handleDeleteEducation = async (educationId) => {
    try {
      setError(null);
      
      const result = await deleteEducation(educationId);
      
      // Handle direct API response - delete returns: {message: "..."}
      if (result && result.message) {
        // Remove education from local state
        setEducation(prevEducation => prevEducation.filter(edu => edu.id !== educationId));
        return { success: true };
      } else {
        // Even empty response can be success for delete
        setEducation(prevEducation => prevEducation.filter(edu => edu.id !== educationId));
        return { success: true };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Update an education record
  const handleUpdateEducation = async (educationId, educationData) => {
    try {
      setError(null);
      
      const result = await updateEducation(educationId, educationData);
      
      // Handle direct API response - backend returns: {message: "...", education: {...}, changes: {...}}
      if (result && result.message && result.education) {
        const updatedEducation = result.education;

        // Transform the updated education data to match UI expectations
        const transformedEducation = transformEducationData(updatedEducation);

        // Update education in local state
        setEducation(prevEducation => {
          const newEducation = prevEducation.map(edu =>
            edu.id === educationId ? transformedEducation : edu
          );
          return newEducation;
        });

        return { success: true, data: transformedEducation };
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Fetch education on component mount
  useEffect(() => {
    fetchEducation();
  }, []);

  return {
    education,
    loading,
    error,
    fetchEducation,
    addEducation: handleAddEducation,
    deleteEducation: handleDeleteEducation,
    updateEducation: handleUpdateEducation,
    refetch: fetchEducation
  };
};
