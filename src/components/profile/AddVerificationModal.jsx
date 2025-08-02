import { MaterialIcons } from '@expo/vector-icons';
import * as DocumentPicker from 'expo-document-picker';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { uploadAadhar, uploadPan } from '../../services/api/uploadApi';

const AddVerificationModal = ({ visible, onClose, onAdd }) => {
  const [formData, setFormData] = useState({
    type: '',
    documentNumber: '',
    description: '',
    document: null,
  });
  const [loading, setLoading] = useState(false);

  const verificationTypes = [
    { id: 'aadhaar', label: 'Aadhar Card', description: 'Government issued identity verification' },
    { id: 'pan', label: 'PAN Card', description: 'Income tax department identity verification' },
  ];

  const handleDocumentPick = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];

        // Validate file size (5MB limit)
        const maxSize = 5 * 1024 * 1024; // 5MB in bytes
        if (file.size > maxSize) {
          Alert.alert('File Too Large', 'Please select a file smaller than 5MB.');
          return;
        }

        setFormData(prev => ({
          ...prev,
          document: {
            uri: file.uri,
            name: file.name,
            type: file.mimeType,
            size: file.size,
          }
        }));
      }
    } catch (error) {
      console.error('Document picker error:', error);
      Alert.alert('Error', 'Failed to pick document. Please try again.');
    }
  };

  const handleSubmit = async () => {
    if (!formData.type || !formData.document) {
      Alert.alert('Error', 'Please select verification type and upload document');
      return;
    }

    setLoading(true);
    try {
      let result;

      // Call appropriate API based on verification type
      if (formData.type === 'aadhaar') {
        result = await uploadAadhar(formData.document);
      } else if (formData.type === 'pan') {
        result = await uploadPan(formData.document);
      } else {
        throw new Error('Invalid verification type');
      }

      const selectedType = verificationTypes.find(t => t.id === formData.type);
      const newVerification = {
        id: formData.type,
        title: selectedType.label,
        status: 'Pending', // Status will be updated after verification
        description: selectedType.description,
        backgroundColor: '#FFFBEA',
        statusColor: '#FEB43A',
        documentNumber: formData.documentNumber,
        document: formData.document,
        uploadResult: result,
      };

      onAdd(newVerification);
      handleClose();
      Alert.alert(
        'Upload Successful!',
        'Your document has been uploaded successfully. BlueForce admin will review and verify your document within 24-48 hours. You will be notified once the verification is complete.',
        [{ text: 'OK', style: 'default' }]
      );
    } catch (error) {
      console.error('Verification upload error:', error);
      Alert.alert('Error', error.message || 'Failed to upload verification document');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setFormData({
      type: '',
      documentNumber: '',
      description: '',
      document: null,
    });
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose} style={styles.closeButton}>
            <MaterialIcons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>
          <Text style={styles.title}>Add Verification</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.section}>
            <Text style={styles.label}>Verification Type *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeContainer}>
              {verificationTypes.map((type) => (
                <TouchableOpacity
                  key={type.id}
                  style={[
                    styles.typeCard,
                    formData.type === type.id && styles.typeCardSelected
                  ]}
                  onPress={() => setFormData(prev => ({ ...prev, type: type.id }))}
                >
                  <Text style={[
                    styles.typeLabel,
                    formData.type === type.id && styles.typeLabelSelected
                  ]}>
                    {type.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Document Number (Optional)</Text>
            <TextInput
              style={styles.input}
              value={formData.documentNumber}
              onChangeText={(text) => setFormData(prev => ({ ...prev, documentNumber: text }))}
              placeholder={formData.type === 'aadhaar' ? 'Enter Aadhar number (optional)' : 'Enter PAN number (optional)'}
              placeholderTextColor="#9CA3AF"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.label}>Upload Document *</Text>
            <TouchableOpacity style={styles.uploadButton} onPress={handleDocumentPick}>
              <MaterialIcons name="cloud-upload" size={32} color="#3B82F6" />
              <Text style={styles.uploadText}>
                {formData.document ? formData.document.name : 'Choose File'}
              </Text>
              <Text style={styles.uploadSubtext}>
                PDF, JPG, PNG up to 5MB
              </Text>
            </TouchableOpacity>
            {formData.document && (
              <View style={styles.selectedFileInfo}>
                <MaterialIcons name="check-circle" size={16} color="#10B981" />
                <Text style={styles.selectedFileText}>
                  File selected: {formData.document.name}
                </Text>
              </View>
            )}
          </View>

          {/* Admin Review Notice */}
          <View style={styles.reviewNotice}>
            <MaterialIcons name="info" size={20} color="#3B82F6" />
            <View style={styles.reviewNoticeText}>
              <Text style={styles.reviewNoticeTitle}>Admin Review Process</Text>
              <Text style={styles.reviewNoticeDescription}>
                Your uploaded document will be reviewed by BlueForce admin within 24-48 hours.
                You'll receive a notification once verification is complete.
              </Text>
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleClose}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.submitButton, loading && styles.submitButtonDisabled]} 
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.submitButtonText}>Submit</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  closeButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
  },
  placeholder: {
    width: 32,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  typeContainer: {
    flexDirection: 'row',
  },
  typeCard: {
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    marginRight: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  typeCardSelected: {
    borderColor: '#3B82F6',
    backgroundColor: '#EFF6FF',
  },
  typeLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
  },
  typeLabelSelected: {
    color: '#3B82F6',
  },
  input: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#1F2937',
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  uploadButton: {
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
    borderRadius: 8,
    paddingVertical: 32,
    alignItems: 'center',
  },
  uploadText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#3B82F6',
    marginTop: 8,
  },
  uploadSubtext: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  footer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    gap: 12,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B7280',
  },
  submitButton: {
    flex: 1,
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  selectedFileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 8,
    backgroundColor: '#F0FDF4',
    borderRadius: 6,
  },
  selectedFileText: {
    fontSize: 14,
    color: '#059669',
    marginLeft: 6,
    flex: 1,
  },
  reviewNotice: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 8,
  },
  reviewNoticeText: {
    flex: 1,
    marginLeft: 8,
  },
  reviewNoticeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  reviewNoticeDescription: {
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 16,
  },
});

export default AddVerificationModal;
