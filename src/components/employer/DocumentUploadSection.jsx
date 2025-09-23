import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import { useDocumentUpload } from '../../hooks/useDocumentUpload';

const DocumentUploadSection = ({ profileData, onRefresh }) => {
  const { userType } = useAuth();
  const [companyType, setCompanyType] = useState('self_owned'); // 'self_owned' or 'big_company'

  const {
    uploadPan,
    uploadAadhar,
    uploadGst,
    uploadCompanyReg,
    getUploadState
  } = useDocumentUpload();

  // 🔥 SAFETY CHECK: Only render for employers
  if (userType !== 'employer') {
    return null;
  }

  // Initialize company type from profile data only once
  React.useEffect(() => {
    if (profileData?.companyInfo?.company_type) {
      setCompanyType(profileData.companyInfo.company_type);
    }
    // Don't auto-switch based on documents to prevent switching after upload
  }, [profileData?.companyInfo?.company_type]); // Removed document dependency

  // Get required documents based on company type
  const getRequiredDocuments = () => {
    if (companyType === 'big_company') {
      return {
        director: ['director_pan', 'director_aadhar'],
        company: ['company_pan', 'company_gst', 'company_registration']
      };
    } else {
      return {
        owner: ['owner_pan', 'owner_aadhar', 'owner_gst']
      };
    }
  };

  // Get document completion status
  const getDocumentStatus = () => {
    const documents = profileData?.documents || {};
    const requiredDocs = getRequiredDocuments();

    let totalRequired = 0;
    let uploadedCount = 0;

    Object.values(requiredDocs).forEach(docArray => {
      totalRequired += docArray.length;
      uploadedCount += docArray.filter(docType => {
        // Map document types to actual API response keys
        const apiKey = mapDocumentTypeToApiKey(docType);
        return documents[apiKey];
      }).length;
    });

    return {
      uploaded: uploadedCount,
      total: totalRequired,
      percentage: totalRequired > 0 ? Math.round((uploadedCount / totalRequired) * 100) : 0,
      isComplete: uploadedCount === totalRequired && totalRequired > 0
    };
  };

  // Map our document types to API response keys
  const mapDocumentTypeToApiKey = (docType) => {
    const mapping = {
      'director_pan': 'pan',
      'director_aadhar': 'aadhar',
      'owner_pan': 'pan',
      'owner_aadhar': 'aadhar',
      'owner_gst': 'gst',
      'company_pan': 'pan',
      'company_gst': 'gst',
      'company_registration': 'company_registration'
    };
    return mapping[docType] || docType;
  };

  const handleUploadSuccess = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  // Handle document upload based on type
  const handleDocumentUpload = async (docType) => {
    try {
      const file = await pickDocument();
      if (!file) return;

      let result;
      switch (docType) {
        case 'pan':
        case 'company_pan':
          result = await uploadPan(file);
          break;
        case 'aadhar':
          result = await uploadAadhar(file);
          break;
        case 'gst':
          result = await uploadGst(file);
          break;
        case 'company_registration':
          result = await uploadCompanyReg(file);
          break;
        default:
          throw new Error('Unknown document type');
      }

      if (result) {
        handleUploadSuccess();
      }
    } catch (error) {
      console.error('Upload error:', error);
      Alert.alert('Upload Error', error.message || 'Failed to upload document');
    }
  };

  // Handle document viewing
  const handleViewDocument = async (storagePath) => {
    if (!storagePath) {
      Alert.alert('Error', 'Document URL not available');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(storagePath);
      if (supported) {
        await Linking.openURL(storagePath);
      } else {
        Alert.alert('Error', 'Cannot open this document. Please try again later.');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Failed to open document');
    }
  };

  // Document picker with multiple options
  const pickDocument = async () => {
    return new Promise((resolve) => {
      Alert.alert(
        'Select File',
        'Choose how you want to select the file',
        [
          {
            text: 'Camera',
            onPress: () => selectFromCamera(resolve),
          },
          {
            text: 'Gallery',
            onPress: () => selectFromGallery(resolve),
          },
          {
            text: 'Documents',
            onPress: () => selectFromDocuments(resolve),
          },
          {
            text: 'Cancel',
            style: 'cancel',
            onPress: () => resolve(null),
          },
        ]
      );
    });
  };

  // Select from camera
  const selectFromCamera = async (resolve) => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        resolve(null);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const file = {
          uri: result.assets[0].uri,
          type: result.assets[0].type || 'image/jpeg',
          name: `document_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
        resolve(file);
      } else {
        resolve(null);
      }
    } catch (error) {
      console.error('Error selecting from camera:', error);
      Alert.alert('Error', 'Failed to take photo');
      resolve(null);
    }
  };

  // Select from gallery
  const selectFromGallery = async (resolve) => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery permission is required to select photos');
        resolve(null);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const file = {
          uri: result.assets[0].uri,
          type: result.assets[0].type || 'image/jpeg',
          name: `document_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
        resolve(file);
      } else {
        resolve(null);
      }
    } catch (error) {
      console.error('Error selecting from gallery:', error);
      Alert.alert('Error', 'Failed to select image');
      resolve(null);
    }
  };

  // Select from documents
  const selectFromDocuments = async (resolve) => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/jpeg', 'image/png'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets[0]) {
        const file = {
          uri: result.assets[0].uri,
          type: result.assets[0].mimeType,
          name: result.assets[0].name,
          size: result.assets[0].size,
        };
        resolve(file);
      } else {
        resolve(null);
      }
    } catch (error) {
      console.error('Error selecting document:', error);
      Alert.alert('Error', 'Failed to select document');
      resolve(null);
    }
  };

  const status = getDocumentStatus();

  // Compact document list for display
  const getDocumentList = () => {
    const docs = [];
    if (companyType === 'self_owned') {
      docs.push(
        { key: 'company_registration', title: 'Company Registration', document: profileData?.documents?.company_registration },
        { key: 'gst', title: 'GST Certificate', document: profileData?.documents?.gst },
        { key: 'pan', title: 'Company PAN', document: profileData?.documents?.pan }
      );
    } else {
      docs.push(
        { key: 'pan', title: 'Director PAN Card', document: profileData?.documents?.pan },
        { key: 'aadhar', title: 'Director Aadhar Card', document: profileData?.documents?.aadhar },
        { key: 'company_pan', title: 'Company PAN', document: profileData?.documents?.pan }, // Use same pan field
        { key: 'gst', title: 'Company GST Certificate', document: profileData?.documents?.gst },
        { key: 'company_registration', title: 'Company Registration', document: profileData?.documents?.company_registration }
      );
    }
    return docs;
  };

  return (
    <View style={styles.container}>
      {/* Compact Header with Status */}
      <View style={styles.compactHeader}>
        <Text style={styles.statusText}>
          {status.uploaded}/{status.total} documents uploaded ({status.percentage}% complete)
        </Text>
        {status.isComplete && (
          <Ionicons name="checkmark-circle" size={16} color="#10B981" />
        )}
      </View>

      {/* Company Type Selection */}
      <View style={styles.companyTypeSection}>
        <Text style={styles.sectionTitle}>Organization Type</Text>
        <View style={styles.companyTypeOptions}>
          <TouchableOpacity
            style={[
              styles.companyTypeOption,
              companyType === 'self_owned' && styles.companyTypeOptionSelected
            ]}
            onPress={() => setCompanyType('self_owned')}
          >
            <View style={styles.companyTypeHeader}>
              <Ionicons
                name="person-circle-outline"
                size={24}
                color={companyType === 'self_owned' ? '#000000' : '#666666'}
              />
              <Text style={[
                styles.companyTypeTitle,
                companyType === 'self_owned' && styles.companyTypeSelectedText
              ]}>
                Self-Owned Business
              </Text>
            </View>
            <Text style={styles.companyTypeDescription} numberOfLines={2}>
              Individual proprietorship or small business
            </Text>
            <Text style={styles.companyTypeRequirements} numberOfLines={2}>
              Required: Company Registration, GST, Company PAN
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.companyTypeOption,
              companyType === 'big_company' && styles.companyTypeOptionSelected
            ]}
            onPress={() => setCompanyType('big_company')}
          >
            <View style={styles.companyTypeHeader}>
              <Ionicons
                name="business-outline"
                size={24}
                color={companyType === 'big_company' ? '#000000' : '#666666'}
              />
              <Text style={[
                styles.companyTypeTitle,
                companyType === 'big_company' && styles.companyTypeSelectedText
              ]}>
                Registered Company
              </Text>
            </View>
            <Text style={styles.companyTypeDescription} numberOfLines={2}>
              Private/Public limited company with directors
            </Text>
            <Text style={styles.companyTypeRequirements} numberOfLines={2}>
              Required: Director PAN & Aadhar + Company PAN, GST & Registration
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Compact Document List */}
      <View style={styles.documentList}>
        {getDocumentList().map((doc) => (
          <View key={doc.key} style={styles.documentItem}>
            <View style={styles.documentInfo}>
              <Ionicons
                name={doc.document ? "document-text" : "document-outline"}
                size={18}
                color={doc.document ? "#10B981" : "#9CA3AF"}
              />
              <View style={styles.documentTextContainer}>
                <Text style={[styles.documentName, doc.document && styles.documentUploaded]} numberOfLines={2}>
                  {doc.title}
                </Text>
                {doc.document && (
                  <Ionicons name="checkmark-circle" size={12} color="#10B981" style={styles.checkIcon} />
                )}
              </View>
            </View>
            <View style={styles.documentActions}>
              {doc.document && (
                <TouchableOpacity
                  style={styles.iconButton}
                  onPress={() => handleViewDocument(doc.document.storage_path)}
                >
                  <Ionicons name="eye" size={18} color="#3B82F6" />
                </TouchableOpacity>
              )}
              <TouchableOpacity
                style={[styles.iconButton, styles.uploadIconButton]}
                onPress={() => handleDocumentUpload(doc.key)}
                disabled={getUploadState(doc.key).loading}
              >
                {getUploadState(doc.key).loading ? (
                  <Text style={styles.smallSpinner}>⟳</Text>
                ) : (
                  <Ionicons
                    name={doc.document ? "refresh" : "add"}
                    size={18}
                    color="#FFFFFF"
                  />
                )}
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </View>


    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginLeft: 8,
  },
  statusBadge: {
    backgroundColor: '#F8F8F8',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
  },
  // Compact header styles
  compactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
  },
  // Document list styles
  documentList: {
    marginBottom: 16,
  },
  documentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 6,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    minHeight: 60,
  },
  documentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    paddingRight: 8,
  },
  documentTextContainer: {
    flex: 1,
    marginLeft: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  documentName: {
    fontSize: 13,
    color: '#6B7280',
    flex: 1,
    lineHeight: 16,
  },
  documentUploaded: {
    color: '#111827',
    fontWeight: '500',
  },
  checkIcon: {
    marginLeft: 6,
  },
  documentActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5E7EB',
  },
  uploadIconButton: {
    backgroundColor: '#000000',
  },
  smallSpinner: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  // Company type selection
  companyTypeSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  companyTypeOptions: {
    gap: 12,
  },
  companyTypeOption: {
    padding: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    backgroundColor: '#FFFFFF',
  },
  companyTypeOptionSelected: {
    borderColor: '#000000',
    backgroundColor: '#F8F8F8',
  },
  companyTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  companyTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666666',
    marginLeft: 12,
  },
  companyTypeSelectedText: {
    color: '#000000',
  },
  companyTypeDescription: {
    fontSize: 13,
    color: '#666666',
    marginBottom: 4,
    lineHeight: 18,
  },
  companyTypeRequirements: {
    fontSize: 11,
    color: '#999999',
    fontStyle: 'italic',
    lineHeight: 14,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBar: {
    height: 6,
    backgroundColor: '#E5E7EB',
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#000000',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
  },
  statusContainer: {
    marginBottom: 16,
  },
  completeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ECFDF5',
    padding: 12,
    borderRadius: 8,
  },
  completeText: {
    fontSize: 14,
    color: '#065F46',
    fontWeight: '500',
    marginLeft: 8,
  },
  incompleteStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFBEB',
    padding: 12,
    borderRadius: 8,
  },
  incompleteText: {
    fontSize: 14,
    color: '#92400E',
    fontWeight: '500',
    marginLeft: 8,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  expandButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#CCCCCC',
  },
  expandButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  documentsContainer: {
    maxHeight: 500,
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  companyTypeSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 16,
    lineHeight: 20,
  },
  companyTypeOptions: {
    gap: 12,
  },
  companyTypeOption: {
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
    borderRadius: 12,
    padding: 16,
  },
  companyTypeOptionSelected: {
    backgroundColor: '#F8F8F8',
    borderColor: '#000000',
  },
  companyTypeHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  companyTypeTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333333',
    marginLeft: 12,
  },
  companyTypeSelectedText: {
    color: '#000000',
  },
  companyTypeDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 8,
    lineHeight: 18,
  },
  companyTypeRequirements: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
    lineHeight: 16,
  },
  documentSection: {
    marginBottom: 24,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#CCCCCC',
  },
});

export default DocumentUploadSection;
