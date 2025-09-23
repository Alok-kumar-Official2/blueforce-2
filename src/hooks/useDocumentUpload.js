import { useCallback, useState } from 'react';
import Toast from 'react-native-toast-message';
import { validateDocumentFile } from '../services/api/employerDocumentApi';
import {
    uploadEmployerAadhar,
    uploadEmployerCompanyLogo,
    uploadEmployerCompanyRegistration,
    uploadEmployerGst,
    uploadEmployerPan
} from '../services/api/employerUploadApi';

/**
 * Custom hook for managing document uploads
 * Provides upload functions, validation, and state management
 */
export const useDocumentUpload = () => {
  const [uploadStates, setUploadStates] = useState({
    logo: { loading: false, error: null, data: null },
    pan: { loading: false, error: null, data: null },
    aadhar: { loading: false, error: null, data: null },
    gst: { loading: false, error: null, data: null },
    companyRegistration: { loading: false, error: null, data: null },
    company_pan: { loading: false, error: null, data: null },
  });

  /**
   * Set upload state for a specific document type
   */
  const setUploadState = useCallback((docType, state) => {
    setUploadStates(prev => ({
      ...prev,
      [docType]: { ...prev[docType], ...state }
    }));
  }, []);

  /**
   * Reset upload state for a specific document type
   */
  const resetUploadState = useCallback((docType) => {
    setUploadStates(prev => ({
      ...prev,
      [docType]: { loading: false, error: null, data: null }
    }));
  }, []);

  /**
   * Generic upload handler
   */
  const handleUpload = useCallback(async (docType, file, uploadFunction, documentType = 'document') => {
    try {
      // Validate file
      const validation = validateDocumentFile(file, documentType);
      if (!validation.isValid) {
        throw new Error(validation.error);
      }

      // Set loading state
      setUploadState(docType, { loading: true, error: null });

      // Upload file
      const response = await uploadFunction(file);

      // Set success state
      setUploadState(docType, { 
        loading: false, 
        error: null, 
        data: response 
      });

      Toast.show({
        type: 'success',
        text1: 'Upload Successful',
        text2: `${docType.charAt(0).toUpperCase() + docType.slice(1)} uploaded successfully`,
      });

      return response;
    } catch (error) {
      console.error(`Error uploading ${docType}:`, error);
      
      setUploadState(docType, { 
        loading: false, 
        error: error.message || 'Upload failed',
        data: null 
      });

      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: error.message || `Failed to upload ${docType}`,
      });

      throw error;
    }
  }, [setUploadState]);

  /**
   * Upload company logo
   */
  const uploadLogo = useCallback(async (file) => {
    return handleUpload('logo', file, uploadEmployerCompanyLogo, 'logo');
  }, [handleUpload]);

  /**
   * Upload PAN document
   */
  const uploadPan = useCallback(async (file) => {
    return handleUpload('pan', file, uploadEmployerPan);
  }, [handleUpload]);

  /**
   * Upload Aadhar document
   */
  const uploadAadhar = useCallback(async (file) => {
    return handleUpload('aadhar', file, uploadEmployerAadhar);
  }, [handleUpload]);

  /**
   * Upload GST document
   */
  const uploadGst = useCallback(async (file) => {
    return handleUpload('gst', file, uploadEmployerGst);
  }, [handleUpload]);

  /**
   * Upload Company Registration document
   */
  const uploadCompanyReg = useCallback(async (file) => {
    return handleUpload('companyRegistration', file, uploadEmployerCompanyRegistration);
  }, [handleUpload]);

  /**
   * Get upload state for a specific document type
   */
  const getUploadState = useCallback((docType) => {
    return uploadStates[docType] || { loading: false, error: null, data: null };
  }, [uploadStates]);

  /**
   * Check if any upload is in progress
   */
  const isAnyUploading = useCallback(() => {
    return Object.values(uploadStates).some(state => state.loading);
  }, [uploadStates]);

  /**
   * Get overall upload progress
   */
  const getUploadProgress = useCallback((requiredDocs = []) => {
    if (requiredDocs.length === 0) return 0;
    
    const completedCount = requiredDocs.filter(docType => 
      uploadStates[docType]?.data
    ).length;
    
    return Math.round((completedCount / requiredDocs.length) * 100);
  }, [uploadStates]);

  /**
   * Check if all required documents are uploaded
   */
  const areAllUploaded = useCallback((requiredDocs = []) => {
    return requiredDocs.every(docType => uploadStates[docType]?.data);
  }, [uploadStates]);

  /**
   * Get uploaded documents data
   */
  const getUploadedDocuments = useCallback(() => {
    const uploaded = {};
    Object.keys(uploadStates).forEach(docType => {
      if (uploadStates[docType]?.data) {
        uploaded[docType] = uploadStates[docType].data;
      }
    });
    return uploaded;
  }, [uploadStates]);

  /**
   * Clear all upload states
   */
  const clearAllStates = useCallback(() => {
    setUploadStates({
      logo: { loading: false, error: null, data: null },
      pan: { loading: false, error: null, data: null },
      aadhar: { loading: false, error: null, data: null },
      gst: { loading: false, error: null, data: null },
      companyRegistration: { loading: false, error: null, data: null },
    });
  }, []);

  /**
   * Set existing documents (for initialization) - DEPRECATED
   * Use profile data directly instead
   */
  const setExistingDocuments = useCallback((_documents) => {
    console.warn('setExistingDocuments is deprecated. Use profile data directly.');
    // No-op to prevent breaking existing code
  }, []);

  return {
    // Upload functions
    uploadLogo,
    uploadPan,
    uploadAadhar,
    uploadGst,
    uploadCompanyReg,
    
    // State management
    uploadStates,
    getUploadState,
    resetUploadState,
    clearAllStates,
    setExistingDocuments,
    
    // Utility functions
    isAnyUploading,
    getUploadProgress,
    areAllUploaded,
    getUploadedDocuments,
  };
};
