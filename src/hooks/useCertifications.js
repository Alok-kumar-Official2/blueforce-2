// Custom hook for managing certifications
import { useEffect, useState } from 'react';
import {
  createCertification as addCertification,
  deleteCertification,
  getCertifications
} from '../services/certificationsService';

export const useCertifications = () => {
  const [certifications, setCertifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Transform API response to match UI expectations
  const transformCertificationData = (apiData) => {
    // Handle null apiData
    if (!apiData) return null;
    
    return {
      id: apiData.id,
      name: apiData.certificateName || apiData.certificate_name || apiData.name,
      description: apiData.certificateDescription || apiData.certificate_description || apiData.description,
      link: apiData.certificateLink || apiData.certificate_url || apiData.link,
      status: apiData.status || 'pending',
      created_at: apiData.created_at,
      updated_at: apiData.updated_at
    };
  };

  // Fetch certifications from API
  const fetchCertifications = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await getCertifications();

      // Handle direct API response (array of certification records)
      if (Array.isArray(result)) {
        const transformedData = result.map(transformCertificationData).filter(Boolean);

        // Remove duplicates based on id
        const uniqueCertifications = transformedData.filter((cert, index, self) =>
          index === self.findIndex(c => c.id === cert.id)
        );

        setCertifications(uniqueCertifications);
      } else if (result && Array.isArray(result.data)) {
        // Handle wrapped response if API changes
        const transformedData = result.data.map(transformCertificationData).filter(Boolean);
        
        const uniqueCertifications = transformedData.filter((cert, index, self) =>
          index === self.findIndex(c => c.id === cert.id)
        );

        setCertifications(uniqueCertifications);
      } else {
        setCertifications([]);
      }
    } catch (err) {
      setError(err.message);
      setCertifications([]);
    } finally {
      setLoading(false);
    }
  };

  // Add a new certification
  const handleAddCertification = async (certificationData, certificateFile = null) => {
    try {
      setError(null);
      
      const result = await addCertification(certificationData, certificateFile);
      
      // Handle direct API response - backend returns direct certification object with message
      if (result && result.id && result.certificateName) {
        // Transform the new certification data to match UI expectations
        const transformedCertification = transformCertificationData(result);
        
        // Add the new certification to the local state
        setCertifications(prevCertifications => [...prevCertifications, transformedCertification]);
        return { success: true, data: transformedCertification };
      } else {
        throw new Error('Failed to create certification - invalid response format');
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Delete a certification
  const handleDeleteCertification = async (certificationId) => {
    try {
      setError(null);
      
      const result = await deleteCertification(certificationId);
      
      // Handle direct API response - delete returns: {message: "..."}
      if (result && result.message) {
        // Remove certification from local state
        setCertifications(prevCertifications => 
          prevCertifications.filter(cert => cert.id !== certificationId)
        );
        return { success: true };
      } else {
        // Even empty response can be success for delete
        setCertifications(prevCertifications => 
          prevCertifications.filter(cert => cert.id !== certificationId)
        );
        return { success: true };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  // Fetch certifications on component mount
  useEffect(() => {
    fetchCertifications();
  }, []);

  return {
    certifications,
    loading,
    error,
    fetchCertifications,
    addCertification: handleAddCertification,
    deleteCertification: handleDeleteCertification,
    refetch: fetchCertifications
  };
};
