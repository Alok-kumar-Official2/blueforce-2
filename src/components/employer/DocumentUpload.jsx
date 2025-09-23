import { Ionicons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Linking,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { formatFileSize, validateDocumentFile } from '../../services/api/employerDocumentApi';

/**
 * Document Upload Component
 * Handles file selection, validation, and upload for employer documents
 */
const DocumentUpload = ({
  title,
  description,
  documentType = 'document', // 'logo' or 'document'
  onUpload,
  uploadedDocument = null,
  loading = false,
  required = false,
  style = {}
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const isLogo = documentType === 'logo';
  const maxSize = isLogo ? '2MB' : '5MB';
  const allowedTypes = isLogo ? 'JPG, PNG' : 'PDF, JPG, PNG';

  /**
   * Handle file selection from device
   */
  const handleFileSelect = async () => {
    try {
      Alert.alert(
        'Select File',
        'Choose how you want to select the file',
        [
          {
            text: 'Camera',
            onPress: selectFromCamera,
          },
          {
            text: 'Gallery',
            onPress: selectFromGallery,
          },
          ...(documentType !== 'logo' ? [{
            text: 'Documents',
            onPress: selectFromDocuments,
          }] : []),
          {
            text: 'Cancel',
            style: 'cancel',
          },
        ]
      );
    } catch (error) {
      console.error('Error in file selection:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to open file selector',
      });
    }
  };

  /**
   * Select image from camera
   */
  const selectFromCamera = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: isLogo ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const file = {
          uri: result.assets[0].uri,
          type: result.assets[0].type || 'image/jpeg',
          name: `${documentType}_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
        
        handleFileValidation(file);
      }
    } catch (error) {
      console.error('Error selecting from camera:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to capture image',
      });
    }
  };

  /**
   * Select image from gallery
   */
  const selectFromGallery = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert('Permission Required', 'Gallery permission is required to select photos');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: isLogo ? [1, 1] : [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        const file = {
          uri: result.assets[0].uri,
          type: result.assets[0].type || 'image/jpeg',
          name: `${documentType}_${Date.now()}.jpg`,
          size: result.assets[0].fileSize || 0,
        };
        
        handleFileValidation(file);
      }
    } catch (error) {
      console.error('Error selecting from gallery:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to select image',
      });
    }
  };

  /**
   * Select document from file system
   */
  const selectFromDocuments = async () => {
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
        
        handleFileValidation(file);
      }
    } catch (error) {
      console.error('Error selecting document:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to select document',
      });
    }
  };

  /**
   * Validate selected file
   */
  const handleFileValidation = (file) => {
    const validation = validateDocumentFile(file, documentType);
    
    if (!validation.isValid) {
      Alert.alert('Invalid File', validation.error);
      return;
    }

    setSelectedFile(file);
    Toast.show({
      type: 'success',
      text1: 'File Selected',
      text2: `${file.name} (${formatFileSize(file.size)})`,
    });
  };

  /**
   * Handle file upload
   */
  const handleUpload = async () => {
    if (!selectedFile) {
      Alert.alert('No File Selected', 'Please select a file to upload');
      return;
    }

    try {
      setUploading(true);
      await onUpload(selectedFile);
      setSelectedFile(null);
      Toast.show({
        type: 'success',
        text1: 'Upload Successful',
        text2: `${title} uploaded successfully`,
      });
    } catch (error) {
      console.error('Upload error:', error);
      Toast.show({
        type: 'error',
        text1: 'Upload Failed',
        text2: error.message || 'Failed to upload file',
      });
    } finally {
      setUploading(false);
    }
  };

  /**
   * Remove selected file
   */
  const handleRemoveFile = () => {
    Alert.alert(
      'Remove File',
      'Are you sure you want to remove the selected file?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => setSelectedFile(null)
        },
      ]
    );
  };

  /**
   * Handle viewing uploaded document
   */
  const handleViewDocument = async (documentUrl) => {
    if (!documentUrl) {
      Alert.alert('Error', 'Document URL not available');
      return;
    }

    try {
      const supported = await Linking.canOpenURL(documentUrl);
      if (supported) {
        await Linking.openURL(documentUrl);
      } else {
        Alert.alert('Error', 'Cannot open this document. Please try again later.');
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', 'Failed to open document');
    }
  };

  const getStatusColor = () => {
    if (uploadedDocument) return '#10B981'; // Green for uploaded
    if (selectedFile) return '#F59E0B'; // Orange for selected
    return '#6B7280'; // Gray for empty
  };

  const getStatusIcon = () => {
    if (uploading || loading) return 'hourglass-outline';
    if (uploadedDocument) return 'checkmark-circle';
    if (selectedFile) return 'document';
    return 'cloud-upload-outline';
  };

  const getStatusText = () => {
    if (uploading || loading) return 'Uploading...';
    if (uploadedDocument) return 'Uploaded';
    if (selectedFile) return 'Ready to upload';
    return 'Not uploaded';
  };

  return (
    <View style={[styles.container, style]}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>
            {title}
            {required && <Text style={styles.required}> *</Text>}
          </Text>
          <Text style={styles.description}>{description}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() }]}>
          <Ionicons name={getStatusIcon()} size={16} color="white" />
          <Text style={styles.statusText}>{getStatusText()}</Text>
        </View>
      </View>

      {/* File Info */}
      <Text style={styles.fileInfo}>
        Allowed: {allowedTypes} • Max size: {maxSize}
      </Text>

      {/* Upload Area */}
      <TouchableOpacity
        style={[
          styles.uploadArea,
          selectedFile && styles.uploadAreaSelected,
          uploadedDocument && styles.uploadAreaUploaded,
        ]}
        onPress={handleFileSelect}
        disabled={uploading || loading}
      >
        {selectedFile || uploadedDocument ? (
          <View style={styles.filePreview}>
            {((selectedFile?.type?.startsWith('image/')) || (documentType === 'logo' && uploadedDocument)) && (
              <Image
                source={{ uri: selectedFile?.uri || uploadedDocument?.storage_path }}
                style={styles.imagePreview}
                resizeMode="cover"
              />
            )}
            <View style={styles.fileDetails}>
              <Text style={styles.fileName}>
                {selectedFile?.name || (uploadedDocument ? `${title}.${uploadedDocument?.storage_path?.split('.').pop()}` : 'No file')}
              </Text>
              <Text style={styles.fileSize}>
                {selectedFile ? formatFileSize(selectedFile.size) : 'Uploaded'}
              </Text>
            </View>
            {selectedFile && (
              <TouchableOpacity
                style={styles.removeButton}
                onPress={handleRemoveFile}
              >
                <Ionicons name="close-circle" size={24} color="#EF4444" />
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="cloud-upload-outline" size={48} color="#9CA3AF" />
            <Text style={styles.emptyText}>Tap to select file</Text>
            <Text style={styles.emptySubtext}>
              {isLogo ? 'Upload company logo' : 'Upload document'}
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        {/* Upload/Re-upload Button */}
        {selectedFile ? (
          <TouchableOpacity
            style={[styles.uploadButton, (uploading || loading) && styles.uploadButtonDisabled]}
            onPress={handleUpload}
            disabled={uploading || loading}
          >
            {uploading || loading ? (
              <ActivityIndicator size="small" color="white" />
            ) : (
              <Ionicons name="cloud-upload" size={20} color="white" />
            )}
            <Text style={styles.uploadButtonText}>
              {uploading || loading ? 'Uploading...' : 'Upload File'}
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.selectButton}
            onPress={handleFileSelect}
            disabled={uploading || loading}
          >
            <Ionicons name="add-circle-outline" size={20} color="#000000" />
            <Text style={styles.selectButtonText}>
              {uploadedDocument ? 'Change File' : 'Select File'}
            </Text>
          </TouchableOpacity>
        )}

        {/* View Document Button */}
        {uploadedDocument && (
          <TouchableOpacity
            style={styles.viewButton}
            onPress={() => handleViewDocument(uploadedDocument.storage_path)}
          >
            <Ionicons name="eye-outline" size={20} color="#666666" />
            <Text style={styles.viewButtonText}>View</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  required: {
    color: '#EF4444',
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
    marginLeft: 4,
  },
  fileInfo: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 12,
  },
  uploadArea: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 16,
    backgroundColor: '#F9FAFB',
    minHeight: 120,
  },
  uploadAreaSelected: {
    borderColor: '#F59E0B',
    backgroundColor: '#FFFBEB',
  },
  uploadAreaUploaded: {
    borderColor: '#10B981',
    backgroundColor: '#ECFDF5',
    borderStyle: 'solid',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#374151',
    marginTop: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: 4,
  },
  filePreview: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  imagePreview: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 12,
  },
  fileDetails: {
    flex: 1,
  },
  fileName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
    marginBottom: 4,
  },
  fileSize: {
    fontSize: 12,
    color: '#6B7280',
  },
  removeButton: {
    padding: 4,
  },
  uploadButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#000000',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
  },
  uploadButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  uploadButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  selectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000000',
  },
  selectButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8F8F8',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#666666',
    minWidth: 80,
  },
  viewButtonText: {
    color: '#666666',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
});

export default DocumentUpload;
