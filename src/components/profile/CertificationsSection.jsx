// Certifications Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import { useCertifications } from '../../hooks/useCertifications';
import CertificationModal from './CertificationModal';

const CertificationsSection = () => {
  const { certifications, loading, error, addCertification, deleteCertification } = useCertifications();
  const [showCertificationModal, setShowCertificationModal] = useState(false);

  const handleAddCertification = () => {
    setShowCertificationModal(true);
  };

  const handleDeleteCertification = (cert) => {
    Alert.alert(
      'Delete Certificate',
      `Are you sure you want to delete "${cert.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await deleteCertification(cert.id);
            if (result && result.success) {
              Alert.alert('Success', 'Certificate deleted successfully!');
            } else {
              Alert.alert('Error', result?.error || 'Failed to delete certificate');
            }
          }
        }
      ]
    );
  };

  const handleSaveCertification = async (certificationData) => {
    try {
      const result = await addCertification(certificationData);
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'pending':
      default:
        return 'bg-yellow-100 text-yellow-700';
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return 'checkmark-circle';
      case 'rejected':
        return 'close-circle';
      case 'pending':
      default:
        return 'time';
    }
  };

  if (loading) {
    return (
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color="#3B82F6" />
          <Text className="ml-2 text-gray-600">Loading certificates...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      {/* Always show certificate section */}
      <View className="bg-white rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-2">
          <View className="flex-row items-center">
            <Ionicons name="ribbon-outline" size={18} color="#4B5563" />
            <Text className="ml-2 font-semibold text-gray-800">Certificates</Text>
          </View>
          <TouchableOpacity onPress={handleAddCertification}>
            <Ionicons name="add-circle-outline" size={20} color="#3B82F6" />
          </TouchableOpacity>
        </View>

          {error && (
            <View className="bg-red-50 border border-red-200 rounded-lg p-3 mb-3">
              <Text className="text-red-700 text-sm">{error}</Text>
            </View>
          )}

          {certifications.length > 0 ? (
            <View className="border-l-2 border-blue-400 pl-4 mt-2 space-y-3">
              {certifications.slice().reverse().map((cert) => (
                <View key={cert.id}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-semibold text-gray-900 flex-1">
                      {cert.name}
                    </Text>
                    
                    {/* Status Badge */}
                    <View className={`px-2 py-1 rounded-full flex-row items-center mr-2 ${getStatusColor(cert.status)}`}>
                      <Ionicons 
                        name={getStatusIcon(cert.status)} 
                        size={12} 
                        color={cert.status?.toLowerCase() === 'approved' ? '#059669' : 
                               cert.status?.toLowerCase() === 'rejected' ? '#DC2626' : '#D97706'} 
                      />
                      <Text className="text-xs ml-1 capitalize">{cert.status || 'pending'}</Text>
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={() => handleDeleteCertification(cert)}
                      className="bg-red-200 rounded-full w-5 h-5 items-center justify-center"
                      style={{ elevation: 1 }}
                    >
                      <Ionicons name="close" size={12} color="#DC2626" />
                    </TouchableOpacity>
                  </View>

                  {cert.description && (
                    <Text className="text-sm text-gray-700 mt-1">{cert.description}</Text>
                  )}
                  
                  {cert.file && (
                    <TouchableOpacity
                      onPress={() => Alert.alert('Certificate File', 'File viewing functionality coming soon!')}
                      className="mt-2"
                    >
                      <Text className="text-sm text-blue-600 underline">View Certificate</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          ) : (
            <TouchableOpacity
              onPress={handleAddCertification}
              className="bg-gray-50 border border-dashed border-gray-300 rounded-lg p-4 mt-2"
            >
              <View className="items-center">
                <Ionicons name="ribbon-outline" size={32} color="#9CA3AF" />
                <Text className="text-gray-500 text-sm text-center mt-2">
                  No certificates added yet
                </Text>
                <Text className="text-gray-400 text-xs text-center mt-1">
                  Add your certificates to showcase your qualifications
                </Text>
              </View>
            </TouchableOpacity>
          )}
      </View>

      {/* Certification Modal */}
      <CertificationModal
        visible={showCertificationModal}
        onClose={() => setShowCertificationModal(false)}
        onSave={handleSaveCertification}
      />
    </>
  );
};

export default CertificationsSection;
