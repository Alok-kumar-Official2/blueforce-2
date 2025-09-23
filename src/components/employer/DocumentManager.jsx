import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { useEmployerProfile } from '../../hooks/useEmployerProfile';
import {
  uploadAadharDocument,
  uploadCompanyLogo,
  uploadCompanyRegistration,
  uploadGstDocument,
  uploadPanDocument
} from '../../services/api/employerDocumentApi';
import DocumentUpload from './DocumentUpload';

/**
 * Document Manager Component
 * Handles all employer document uploads based on company type
 */
const DocumentManager = ({ visible, onClose }) => {
  const { profileData, loading: profileLoading, refetch } = useEmployerProfile();
  const [companyType, setCompanyType] = useState('self_owned'); // 'self_owned' or 'big_company'
  const [documents, setDocuments] = useState({
    logo: null,
    pan: null,
    aadhar: null,
    gst: null,
    companyRegistration: null,
  });
  const [uploadingStates, setUploadingStates] = useState({
    logo: false,
    pan: false,
    aadhar: false,
    gst: false,
    companyRegistration: false,
  });

  // Load existing documents from profile
  useEffect(() => {
    if (profileData?.documents) {
      setDocuments({
        logo: profileData.documents.company_logo || null,
        pan: profileData.documents.pan || null,
        aadhar: profileData.documents.aadhar || null,
        gst: profileData.documents.gst || null,
        companyRegistration: profileData.documents.company_registration || null,
      });
    }

    // Determine company type based on existing data or profile info
    if (profileData?.companyInfo?.company_type) {
      setCompanyType(profileData.companyInfo.company_type);
    }
  }, [profileData]);

  /**
   * Handle company type selection
   */
  const handleCompanyTypeChange = (type) => {
    if (hasUploadedDocuments()) {
      Alert.alert(
        'Change Company Type',
        'Changing company type may affect your document requirements. Are you sure?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Change', 
            onPress: () => setCompanyType(type)
          },
        ]
      );
    } else {
      setCompanyType(type);
    }
  };

  /**
   * Check if any documents are uploaded
   */
  const hasUploadedDocuments = () => {
    return Object.values(documents).some(doc => doc !== null);
  };

  /**
   * Set uploading state for a document type
   */
  const setUploadingState = (docType, isUploading) => {
    setUploadingStates(prev => ({
      ...prev,
      [docType]: isUploading
    }));
  };

  /**
   * Update document after successful upload
   */
  const updateDocument = (docType, documentData) => {
    setDocuments(prev => ({
      ...prev,
      [docType]: documentData.document
    }));
    
    // Refresh profile data to get updated documents
    refetch();
  };

  /**
   * Handle company logo upload
   */
  const handleLogoUpload = async (file) => {
    try {
      setUploadingState('logo', true);
      const response = await uploadCompanyLogo(file);
      updateDocument('logo', response);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setUploadingState('logo', false);
    }
  };

  /**
   * Handle PAN document upload
   */
  const handlePanUpload = async (file) => {
    try {
      setUploadingState('pan', true);
      const response = await uploadPanDocument(file);
      updateDocument('pan', response);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setUploadingState('pan', false);
    }
  };

  /**
   * Handle Aadhar document upload
   */
  const handleAadharUpload = async (file) => {
    try {
      setUploadingState('aadhar', true);
      const response = await uploadAadharDocument(file);
      updateDocument('aadhar', response);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setUploadingState('aadhar', false);
    }
  };

  /**
   * Handle GST document upload
   */
  const handleGstUpload = async (file) => {
    try {
      setUploadingState('gst', true);
      const response = await uploadGstDocument(file);
      updateDocument('gst', response);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setUploadingState('gst', false);
    }
  };

  /**
   * Handle Company Registration document upload
   */
  const handleCompanyRegistrationUpload = async (file) => {
    try {
      setUploadingState('companyRegistration', true);
      const response = await uploadCompanyRegistration(file);
      updateDocument('companyRegistration', response);
      return response;
    } catch (error) {
      throw error;
    } finally {
      setUploadingState('companyRegistration', false);
    }
  };

  /**
   * Get completion percentage
   */
  const getCompletionPercentage = () => {
    const requiredDocs = getRequiredDocuments();
    const uploadedCount = requiredDocs.filter(docType => documents[docType]).length;
    return Math.round((uploadedCount / requiredDocs.length) * 100);
  };

  /**
   * Get required documents based on company type
   */
  const getRequiredDocuments = () => {
    const baseRequirements = ['logo', 'pan', 'aadhar', 'gst'];
    
    if (companyType === 'big_company') {
      return [...baseRequirements, 'companyRegistration'];
    }
    
    return baseRequirements;
  };

  /**
   * Check if all required documents are uploaded
   */
  const isCompleted = () => {
    const requiredDocs = getRequiredDocuments();
    return requiredDocs.every(docType => documents[docType]);
  };

  const completionPercentage = getCompletionPercentage();
  const isAllCompleted = isCompleted();

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.title}>Document Upload</Text>
          <Text style={styles.subtitle}>
            Upload required documents for verification
          </Text>
        </View>
        <View style={styles.progressContainer}>
          <Text style={styles.progressText}>{completionPercentage}%</Text>
          <View style={styles.progressBar}>
            <View 
              style={[
                styles.progressFill, 
                { width: `${completionPercentage}%` }
              ]} 
            />
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Company Type Selection */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Company Type</Text>
          <Text style={styles.sectionDescription}>
            Select your company type to determine document requirements
          </Text>
          
          <View style={styles.companyTypeContainer}>
            <TouchableOpacity
              style={[
                styles.companyTypeOption,
                companyType === 'self_owned' && styles.companyTypeOptionSelected
              ]}
              onPress={() => handleCompanyTypeChange('self_owned')}
            >
              <View style={styles.companyTypeHeader}>
                <Ionicons 
                  name="person-circle-outline" 
                  size={24} 
                  color={companyType === 'self_owned' ? '#3B82F6' : '#6B7280'} 
                />
                <Text style={[
                  styles.companyTypeTitle,
                  companyType === 'self_owned' && styles.companyTypeSelectedText
                ]}>
                  Self-Owned Business
                </Text>
              </View>
              <Text style={styles.companyTypeDescription}>
                Individual proprietorship or small business
              </Text>
              <Text style={styles.companyTypeRequirements}>
                Required: Logo, PAN, Aadhar, GST
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.companyTypeOption,
                companyType === 'big_company' && styles.companyTypeOptionSelected
              ]}
              onPress={() => handleCompanyTypeChange('big_company')}
            >
              <View style={styles.companyTypeHeader}>
                <Ionicons 
                  name="business-outline" 
                  size={24} 
                  color={companyType === 'big_company' ? '#3B82F6' : '#6B7280'} 
                />
                <Text style={[
                  styles.companyTypeTitle,
                  companyType === 'big_company' && styles.companyTypeSelectedText
                ]}>
                  Registered Company
                </Text>
              </View>
              <Text style={styles.companyTypeDescription}>
                Private/Public limited company with directors
              </Text>
              <Text style={styles.companyTypeRequirements}>
                Required: Logo, PAN, Aadhar, GST, Company Registration
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Document Uploads */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Required Documents</Text>
          
          {/* Company Logo */}
          <DocumentUpload
            title="Company Logo"
            description="Upload your company logo for branding"
            documentType="logo"
            onUpload={handleLogoUpload}
            uploadedDocument={documents.logo}
            loading={uploadingStates.logo}
            required={true}
          />

          {/* PAN Document */}
          <DocumentUpload
            title="PAN Card"
            description="Upload PAN card of the business owner"
            documentType="document"
            onUpload={handlePanUpload}
            uploadedDocument={documents.pan}
            loading={uploadingStates.pan}
            required={true}
          />

          {/* Aadhar Document */}
          <DocumentUpload
            title="Aadhar Card"
            description="Upload Aadhar card of the business owner"
            documentType="document"
            onUpload={handleAadharUpload}
            uploadedDocument={documents.aadhar}
            loading={uploadingStates.aadhar}
            required={true}
          />

          {/* GST Document */}
          <DocumentUpload
            title="GST Certificate"
            description="Upload GST registration certificate"
            documentType="document"
            onUpload={handleGstUpload}
            uploadedDocument={documents.gst}
            loading={uploadingStates.gst}
            required={true}
          />

          {/* Company Registration (only for big companies) */}
          {companyType === 'big_company' && (
            <DocumentUpload
              title="Company Registration"
              description="Upload company registration certificate"
              documentType="document"
              onUpload={handleCompanyRegistrationUpload}
              uploadedDocument={documents.companyRegistration}
              loading={uploadingStates.companyRegistration}
              required={true}
            />
          )}
        </View>

        {/* Completion Status */}
        {isAllCompleted && (
          <View style={styles.completionBanner}>
            <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            <View style={styles.completionText}>
              <Text style={styles.completionTitle}>All Documents Uploaded!</Text>
              <Text style={styles.completionDescription}>
                Your documents are under review. You'll be notified once verified.
              </Text>
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressContainer: {
    alignItems: 'flex-end',
    minWidth: 80,
  },
  progressText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  progressBar: {
    width: 80,
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 3,
  },
  content: {
    flex: 1,
  },
  section: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 16,
  },
  companyTypeContainer: {
    gap: 12,
  },
  companyTypeOption: {
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    backgroundColor: '#F9FAFB',
  },
  companyTypeOptionSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  companyTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  companyTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 12,
  },
  companyTypeSelectedText: {
    color: '#3B82F6',
  },
  companyTypeDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 8,
    marginLeft: 36,
  },
  companyTypeRequirements: {
    fontSize: 12,
    color: '#9CA3AF',
    fontStyle: 'italic',
    marginLeft: 36,
  },
  completionBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 16,
    margin: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  completionText: {
    flex: 1,
    marginLeft: 12,
  },
  completionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065F46',
    marginBottom: 4,
  },
  completionDescription: {
    fontSize: 14,
    color: '#047857',
  },
});

export default DocumentManager;
