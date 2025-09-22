// Custom hook for managing skills
import { useEffect, useState } from 'react';
import { addSkill, deleteSkill, getSkills, updateSkill } from '../services/skillsService';

export const useSkills = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch skills from API
  const fetchSkills = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await getSkills();
      
      // Handle direct API response (array of skills)
      if (Array.isArray(result)) {
        setSkills(result);
      } else if (result && Array.isArray(result.skills)) {
        // Handle wrapped response if API changes
        setSkills(result.skills);
      } else {
        setSkills([]);
      }
    } catch (err) {
      setError(err.message);
      setSkills([]); // Set empty array on error
    } finally {
      setLoading(false);
    }
  };

  // Add a new skill
  const handleAddSkill = async (skillData) => {
    try {
      setError(null);

      const result = await addSkill(skillData);

      // Handle direct API response - backend returns: {message: "...", skills: [...]}
      if (result && result.message) {
        let newSkills = [];
        
        // Extract skills from response
        if (Array.isArray(result.skills)) {
          newSkills = result.skills;
        }
        
        // Add new skills to local state
        if (newSkills.length > 0) {
          setSkills(prevSkills => [...prevSkills, ...newSkills]);
          return { success: true, data: newSkills };
        }
        
        return { success: true, message: result.message };
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete a skill
  const handleDeleteSkill = async (skillId) => {
    try {
      setError(null);
      
      const result = await deleteSkill(skillId);
      
      // Handle direct API response - delete usually returns success message or empty response
      if (result) {
        // Remove skill from local state
        setSkills(prevSkills => prevSkills.filter(skill => skill.id !== skillId));
        return { success: true };
      } else {
        // Even empty response can be success for delete
        setSkills(prevSkills => prevSkills.filter(skill => skill.id !== skillId));
        return { success: true };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Update a skill
  const handleUpdateSkill = async (skillId, skillData) => {
    try {
      setError(null);

      const result = await updateSkill(skillId, skillData);

      // Handle direct API response - backend returns: {message: "...", skill: {...}, changes: {...}}
      if (result && result.message && result.skill) {
        const updatedSkill = result.skill;
        
        // Update skill in local state
        setSkills(prevSkills => {
          const newSkills = prevSkills.map(skill =>
            skill.id === skillId ? { ...skill, ...updatedSkill } : skill
          );
          return newSkills;
        });

        return { success: true, data: updatedSkill };
      } else {
        throw new Error('Unexpected response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Fetch skills on component mount
  useEffect(() => {
    fetchSkills();
  }, []);

  return {
    skills,
    loading,
    error,
    fetchSkills,
    addSkill: handleAddSkill,
    deleteSkill: handleDeleteSkill,
    updateSkill: handleUpdateSkill,
    refetch: fetchSkills
  };
};
