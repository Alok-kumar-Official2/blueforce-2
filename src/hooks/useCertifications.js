// Custom hook for managing certifications
import { useEffect, useState } from 'react';
import { addCertification, deleteCertification, getCertifications } from '../services/certificationsService';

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
      file: apiData.certificateFile || apiData.certificate_file || apiData.file,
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

      if (result.success) {
        const transformedData = (result.data || []).map(transformCertificationData).filter(Boolean);

        // Remove duplicates based on id
        const uniqueCertifications = transformedData.filter((cert, index, self) =>
          index === self.findIndex(c => c.id === cert.id)
        );

        setCertifications(uniqueCertifications);
      } else {
        setError(result.error);
      }
    } catch (err) {
      console.error('Certifications fetch exception:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a new certification
  const handleAddCertification = async (certificationData) => {
    try {
      setError(null);
      
      // console.log('Adding certification with data:', certificationData);
      const result = await addCertification(certificationData);
      
      if (result.success) {
        // console.log('Raw certification add response:', result.data);
        
        // Handle the response - it might be an array or nested
        let newCertification = result.data;
        if (Array.isArray(result.data) && result.data.length > 0) {
          newCertification = result.data[0];
        } else if (result.data.certification) {
          newCertification = result.data.certification;
        }
        
        // console.log('Extracted new certification data:', newCertification);
        
        // Transform the new certification data to match UI expectations
        const transformedCertification = transformCertificationData(newCertification);
        console.log('Transformed new certification:', transformedCertification);
        
        // Add the new certification to the local state
        setCertifications(prevCertifications => [...prevCertifications, transformedCertification]);
        return { success: true, data: transformedCertification };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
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
      
      // console.log('Deleting certification with ID:', certificationId);
      const result = await deleteCertification(certificationId);
      
      if (result.success) {
        // console.log('Certification deleted successfully');
        // Remove certification from local state
        setCertifications(prevCertifications => 
          prevCertifications.filter(cert => cert.id !== certificationId)
        );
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
