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
      
      if (result.success) {
        setSkills(result.data || []);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new skill
  const handleAddSkill = async (skillData) => {
    try {
      setError(null);

      const result = await addSkill(skillData);

      if (result.success) {
        // Handle the response - API returns {message: "...", skills: [...]}
        let newSkill = result.data;

        // Extract skill from the response structure
        if (result.data.skills && Array.isArray(result.data.skills) && result.data.skills.length > 0) {
          newSkill = result.data.skills[0];
        } else if (Array.isArray(result.data) && result.data.length > 0) {
          newSkill = result.data[0];
        }

        // Add the new skill to the local state instead of refetching
        setSkills(prevSkills => [...prevSkills, newSkill]);
        return { success: true, data: newSkill };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
      
      if (result.success) {
        // Remove skill from local state
        setSkills(prevSkills => prevSkills.filter(skill => skill.id !== skillId));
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

  // Update a skill
  const handleUpdateSkill = async (skillId, skillData) => {
    try {
      setError(null);

      const result = await updateSkill(skillId, skillData);

      if (result.success) {
        // console.log('Raw skill update response:', result.data);

        // Handle the response - it might be nested under 'skill' key or be an array
        let updatedSkill = result.data;

        // Check if the response has nested skill data (similar to education)
        if (result.data.skill) {
          updatedSkill = result.data.skill;
        } else if (Array.isArray(result.data) && result.data.length > 0) {
          updatedSkill = result.data[0];
        }

        // console.log('Extracted updated skill:', updatedSkill);

        // Update skill in local state
        setSkills(prevSkills => {
          const newSkills = prevSkills.map(skill =>
            skill.id === skillId ? { ...skill, ...updatedSkill } : skill
          );
          // console.log('Updated skills list:', newSkills);
          return newSkills;
        });

        return { success: true, data: updatedSkill };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
