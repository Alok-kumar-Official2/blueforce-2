import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import {
    uploadEmployerAadhar,
    uploadEmployerCompanyRegistration,
    uploadEmployerGst,
    uploadEmployerPan
} from '../../services/api/employerUploadApi';
import { pickDocument } from '../../utils/fileUpload';

const DocumentBadge = ({ title, status, onView, hasDocument, onUpload }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Uploaded':
        return {
          backgroundColor: '#E8FCF2',
          color: '#27AE60',
          icon: 'check-circle'
        };
      case 'Not Uploaded':
        return {
          backgroundColor: '#FEE2E2',
          color: '#DC2626',
          icon: 'error-outline'
        };
      default:
        return {
          backgroundColor: '#F3F4F6',
          color: '#6B7280',
          icon: 'help-outline'
        };
    }
  };

  const statusConfig = getStatusConfig(status);

  return (
    <View style={[styles.badge, { backgroundColor: statusConfig.backgroundColor }]}>
      <View style={styles.badgeContent}>
        <MaterialIcons
          name={statusConfig.icon}
          size={16}
          color={statusConfig.color}
        />
        <Text style={[styles.badgeText, { color: statusConfig.color }]}>
          {title}
        </Text>
        <Text style={[styles.statusText, { color: statusConfig.color }]}>
          {status}
        </Text>
        <View style={styles.badgeActions}>
          {hasDocument && (
            <TouchableOpacity onPress={onView} style={styles.actionButton}>
              <MaterialIcons name="visibility" size={16} color={statusConfig.color} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={onUpload} style={styles.actionButton}>
            <MaterialIcons 
              name={hasDocument ? "refresh" : "cloud-upload"} 
              size={16} 
              color="#3B82F6" 
            />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const DocumentUploadSection = ({ profileData, onRefresh }) => {
  const { userType } = useAuth();
  const [uploading, setUploading] = useState({});

  // 🔥 SAFETY CHECK: Only render for employers
  if (userType !== 'employer') {
    
    return null;
  }

  // Debug: Log profile data to see what we're getting
  console.log('DocumentUploadSection profileData:', profileData);

  // Get document status and URLs from profile data
  const getDocuments = () => {
    const documents = [
      {
        id: 'pan',
        title: 'PAN Document',
        status: profileData?.pan_url ? 'Uploaded' : 'Not Uploaded',
        documentUrl: profileData?.pan_url,
        hasDocument: !!profileData?.pan_url,
        uploadFunction: uploadEmployerPan,
        description: 'Company PAN document (PDF, JPG, PNG, max 5MB)'
      },
      {
        id: 'aadhar',
        title: 'Aadhar Document',
        status: profileData?.aadhar_url ? 'Uploaded' : 'Not Uploaded',
        documentUrl: profileData?.aadhar_url,
        hasDocument: !!profileData?.aadhar_url,
        uploadFunction: uploadEmployerAadhar,
        description: 'Company Aadhar document (PDF, JPG, PNG, max 5MB)'
      },
      {
        id: 'gst',
        title: 'GST Document',
        status: profileData?.gst_url ? 'Uploaded' : 'Not Uploaded',
        documentUrl: profileData?.gst_url,
        hasDocument: !!profileData?.gst_url,
        uploadFunction: uploadEmployerGst,
        description: 'Company GST registration document (PDF, JPG, PNG, max 5MB)'
      },
      {
        id: 'registration',
        title: 'Company Registration',
        status: profileData?.company_registration_url ? 'Uploaded' : 'Not Uploaded',
        documentUrl: profileData?.company_registration_url,
        hasDocument: !!profileData?.company_registration_url,
        uploadFunction: uploadEmployerCompanyRegistration,
        description: 'Company registration certificate (PDF, JPG, PNG, max 5MB)'
      }
    ];

    console.log('getDocuments - Generated documents array:', documents);
    return documents;
  };

  const handleViewDocument = async (documentUrl, title) => {
    console.log('handleViewDocument called with:', { documentUrl, title });

    if (!documentUrl) {
      Alert.alert('No Document', `No ${title} found.`);
      return;
    }

    try {
      console.log('Attempting to open URL:', documentUrl);
      const supported = await Linking.canOpenURL(documentUrl);
      console.log('URL supported:', supported);

      if (supported) {
        await Linking.openURL(documentUrl);
      } else {
        Alert.alert('Error', `Cannot open ${title}. Please try again later.`);
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', `Failed to open ${title}: ${error.message}`);
    }
  };

  const handleUploadDocument = async (document) => {
    try {
      console.log('handleUploadDocument called for:', document.title);
      setUploading(prev => ({ ...prev, [document.id]: true }));

      const file = await pickDocument('DOCUMENT');
      console.log('Selected file:', file);
      if (!file) {
        return;
      }

      // Upload the document using the appropriate function
      console.log('Uploading document using function:', document.uploadFunction.name);
      const uploadResult = await document.uploadFunction(file);
      console.log('Upload result:', uploadResult);

      // Refresh profile data to get updated URLs
      if (onRefresh) {
        console.log('Refreshing profile data...');
        await onRefresh();
      }

      Alert.alert('Success', `${document.title} uploaded successfully!`);
    } catch (error) {
      console.error(`Error uploading ${document.title}:`, error);
      Alert.alert('Error', error.message || `Failed to upload ${document.title}`);
    } finally {
      setUploading(prev => ({ ...prev, [document.id]: false }));
    }
  };

  const documents = getDocuments();
  const allDocumentsUploaded = documents.every(doc => doc.hasDocument);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="folder" size={18} color="#4B5563" />
          <Text style={styles.title}>Company Documents</Text>
        </View>
        <TouchableOpacity onPress={() => {
          console.log('Manual refresh triggered');
          if (onRefresh) onRefresh();
        }}>
          <MaterialIcons name="refresh" size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <View style={styles.badgeContainer}>
        {documents.map((document) => (
          <DocumentBadge
            key={document.id}
            title={document.title}
            status={uploading[document.id] ? 'Uploading...' : document.status}
            hasDocument={document.hasDocument}
            onView={() => handleViewDocument(document.documentUrl, document.title)}
            onUpload={() => handleUploadDocument(document)}
          />
        ))}
      </View>

      {/* Show upload prompt and status information */}
      <View style={styles.infoSection}>
        {!allDocumentsUploaded ? (
          <View style={styles.uploadPrompt}>
            <MaterialIcons name="cloud-upload" size={24} color="#3B82F6" />
            <Text style={styles.promptTitle}>Upload Required Documents</Text>
            <Text style={styles.promptText}>
              Please upload all company documents to complete your profile verification
            </Text>
            <View style={styles.documentList}>
              {documents.filter(doc => !doc.hasDocument).map(doc => (
                <Text key={doc.id} style={styles.documentItem}>
                  • {doc.description}
                </Text>
              ))}
            </View>
          </View>
        ) : (
          <View style={styles.statusInfo}>
            <MaterialIcons name="check-circle" size={20} color="#27AE60" />
            <View style={styles.statusTextContainer}>
              <Text style={styles.statusTitle}>All Documents Uploaded</Text>
              <Text style={styles.statusDescription}>
                All required company documents have been uploaded successfully.
                You can update any document by clicking the refresh icon.
              </Text>
            </View>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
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
    color: '#1F2937',
    marginLeft: 8,
  },
  badgeContainer: {
    flexDirection: 'column',
    gap: 12,
  },
  badge: {
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
    flex: 1,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  badgeActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 8,
  },
  actionButton: {
    padding: 4,
    marginLeft: 4,
  },
  infoSection: {
    marginTop: 16,
  },
  uploadPrompt: {
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
  },
  promptTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginTop: 8,
    marginBottom: 4,
  },
  promptText: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 12,
  },
  documentList: {
    alignSelf: 'stretch',
  },
  documentItem: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 4,
    textAlign: 'left',
  },
  statusInfo: {
    backgroundColor: '#F0FDF4',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  statusTextContainer: {
    flex: 1,
    marginLeft: 12,
  },
  statusTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 18,
  },

});

export default DocumentUploadSection;
