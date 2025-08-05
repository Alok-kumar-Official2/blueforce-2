// Custom hook for managing reference data
import { useEffect, useState } from 'react';
import { getAllReferenceData } from '../services/api/referenceDataApi';

export const useReferenceData = () => {
  const [referenceData, setReferenceData] = useState({
    industries: [],
    employmentTypes: [],
    departments: [],
    educationalQualifications: [],
    workModes: [],
    workShifts: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadReferenceData();
  }, []);

  const loadReferenceData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await getAllReferenceData();
      setReferenceData(data);
    } catch (err) {
      console.error('Error loading reference data:', err);
      setError(err.message || 'Failed to load reference data');
      
      // Set fallback data in case of error
      setReferenceData({
        industries: [
          { code: 'tech', label: 'Technology' },
          { code: 'healthcare', label: 'Healthcare' },
          { code: 'finance', label: 'Finance' },
          { code: 'education', label: 'Education' },
        ],
        employmentTypes: [
          { code: 'full-time', label: 'Full-time' },
          { code: 'part-time', label: 'Part-time' },
          { code: 'contract', label: 'Contract' },
          { code: 'freelance', label: 'Freelance' },
        ],
        departments: [
          { id: 1, name: 'Engineering' },
          { id: 2, name: 'Finance' },
          { id: 3, name: 'Marketing' },
          { id: 4, name: 'Human Resources' },
          { id: 5, name: 'Operations' },
          { id: 6, name: 'Sales' },
        ],
        educationalQualifications: [
          { id: 1, name: 'High School' },
          { id: 2, name: 'Associate Degree' },
          { id: 3, name: "Bachelor's Degree" },
          { id: 4, name: "Master's Degree" },
          { id: 5, name: 'Doctorate' },
        ],
        workModes: [
          { code: 'office', label: 'On-site' },
          { code: 'remote', label: 'Remote' },
          { code: 'hybrid', label: 'Hybrid' },
          { code: 'any', label: 'Any' },
        ],
        workShifts: [
          { code: 'day', label: 'Day Shift' },
          { code: 'night', label: 'Night Shift' },
          { code: 'flexible', label: 'Flexible' },
          { code: 'any', label: 'Any' },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const refetch = () => {
    loadReferenceData();
  };

  // Helper functions to get specific data
  const getIndustryByCode = (code) => {
    return referenceData.industries.find(industry => industry.code === code);
  };

  const getIndustryByLabel = (label) => {
    return referenceData.industries.find(industry => industry.label === label);
  };

  const getDepartmentById = (id) => {
    return referenceData.departments.find(dept => dept.id === id);
  };

  const getEducationById = (id) => {
    return referenceData.educationalQualifications.find(edu => edu.id === id);
  };

  const getEmploymentTypeByCode = (code) => {
    return referenceData.employmentTypes.find(type => type.code === code);
  };

  const getWorkModeByCode = (code) => {
    return referenceData.workModes.find(mode => mode.code === code);
  };

  const getWorkShiftByCode = (code) => {
    return referenceData.workShifts.find(shift => shift.code === code);
  };

  return {
    referenceData,
    loading,
    error,
    refetch,
    // Helper functions
    getIndustryByCode,
    getIndustryByLabel,
    getDepartmentById,
    getEducationById,
    getEmploymentTypeByCode,
    getWorkModeByCode,
    getWorkShiftByCode,
  };
};
