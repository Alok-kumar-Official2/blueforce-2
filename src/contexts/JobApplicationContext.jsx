import React, { createContext, useContext, useState } from 'react';
import { Alert } from 'react-native';
import { useAppliedJobs } from '../hooks/useAppliedJobs';
import { applyForJob } from '../services/api/jobApplicationApi';

const JobApplicationContext = createContext();

export const useJobApplication = () => {
  const context = useContext(JobApplicationContext);
  if (!context) {
    throw new Error('useJobApplication must be used within a JobApplicationProvider');
  }
  return context;
};

export const JobApplicationProvider = ({ children }) => {
  const [coverLetterModalVisible, setCoverLetterModalVisible] = useState(false);
  const [selectedJobForApplication, setSelectedJobForApplication] = useState(null);
  const [applying, setApplying] = useState(false);

  // Use the applied jobs hook for state management
  const {
    appliedJobs,
    refreshAppliedJobs,
    withdrawJobApplication,
    isJobApplied
  } = useAppliedJobs();

  // Get applied job IDs for quick lookup
  const appliedJobIds = new Set(appliedJobs.map(app => app.job?.id).filter(Boolean));

  const openCoverLetterModal = (job) => {
    setSelectedJobForApplication(job);
    setCoverLetterModalVisible(true);
  };

  const closeCoverLetterModal = () => {
    setCoverLetterModalVisible(false);
    setSelectedJobForApplication(null);
  };

  const submitApplication = async (coverLetter) => {
    if (!selectedJobForApplication) return;

    try {
      setApplying(true);
      
      // Get job ID safely
      const jobId = selectedJobForApplication.id || selectedJobForApplication._id;
      if (!jobId) {
        throw new Error('Job ID not found');
      }

      // Apply for the job
      await applyForJob(jobId, coverLetter);
      
      // Close modal
      closeCoverLetterModal();
      
      // Refresh applied jobs list
      await refreshAppliedJobs();
      
      // Show success message
      Alert.alert(
        'Application Successful!',
        'Your application has been submitted successfully. You can view your applied jobs in the Home tab.',
        [{ text: 'OK', style: 'default' }]
      );
      
    } catch (error) {
      console.error('Application error:', error);
      Alert.alert(
        'Application Failed',
        error.message || 'Failed to submit application. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    } finally {
      setApplying(false);
    }
  };

  const withdrawApplication = async (applicationId) => {
    try {
      await withdrawJobApplication(applicationId);
      
      Alert.alert(
        'Application Withdrawn',
        'Your application has been successfully withdrawn.',
        [{ text: 'OK', style: 'default' }]
      );
      
    } catch (error) {
      console.error('Withdrawal error:', error);
      Alert.alert(
        'Withdrawal Failed',
        error.message || 'Failed to withdraw application. Please try again.',
        [{ text: 'OK', style: 'default' }]
      );
    }
  };

  const checkIfJobApplied = (jobId) => {
    return appliedJobIds.has(jobId);
  };

  const value = {
    // Modal state
    coverLetterModalVisible,
    selectedJobForApplication,
    applying,

    // Applied jobs data
    appliedJobs,
    appliedJobIds,

    // Functions
    openCoverLetterModal,
    closeCoverLetterModal,
    submitApplication,
    withdrawApplication,
    refreshAppliedJobs,

    // Helper functions (both names for compatibility)
    isJobApplied: checkIfJobApplied,
    checkIfJobApplied,
  };

  return (
    <JobApplicationContext.Provider value={value}>
      {children}
    </JobApplicationContext.Provider>
  );
};
