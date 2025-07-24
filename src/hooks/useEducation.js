// Custom hook for managing education
import { useEffect, useState } from 'react';
import { addEducation, deleteEducation, getEducation, updateEducation } from '../services/educationService';

export const useEducation = () => {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Transform API response to match UI expectations
  const transformEducationData = (apiData) => {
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
      
      if (result.success) {
        const transformedData = (result.data || []).map(transformEducationData);
        setEducation(transformedData);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new education record
  const handleAddEducation = async (educationData) => {
    try {
      setError(null);
      
      const result = await addEducation(educationData);
      
      if (result.success) {
        // Handle the response - it might be an array
        let newEducation = result.data;
        if (Array.isArray(result.data) && result.data.length > 0) {
          newEducation = result.data[0];
        }

        // Transform the new education data to match UI expectations
        const transformedEducation = transformEducationData(newEducation);

        // Add the new education to the local state
        setEducation(prevEducation => [...prevEducation, transformedEducation]);
        return { success: true, data: transformedEducation };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete an education record
  const handleDeleteEducation = async (educationId) => {
    try {
      setError(null);
      
      const result = await deleteEducation(educationId);
      
      if (result.success) {
        // Remove education from local state
        setEducation(prevEducation => prevEducation.filter(edu => edu.id !== educationId));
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

  // Update an education record
  const handleUpdateEducation = async (educationId, educationData) => {
    try {
      setError(null);
      
      const result = await updateEducation(educationId, educationData);
      
      if (result.success) {
        // Handle the response - it might be nested under 'education' key
        let updatedEducation = result.data;

        // Check if the response has nested education data
        if (result.data.education) {
          updatedEducation = result.data.education;
        } else if (Array.isArray(result.data) && result.data.length > 0) {
          updatedEducation = result.data[0];
        }

        console.log('Raw updated education data:', updatedEducation);

        // Transform the updated education data to match UI expectations
        const transformedEducation = transformEducationData(updatedEducation);

        // console.log('Transformed updated education:', transformedEducation);

        // Update education in local state
        setEducation(prevEducation => {
          const newEducation = prevEducation.map(edu =>
            edu.id === educationId ? transformedEducation : edu
          );
          // console.log('Updated education list:', newEducation);
          return newEducation;
        });

        return { success: true, data: transformedEducation };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
