// Certifications Section Component
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Alert, Linking, Text, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';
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

  const handleSaveCertification = async (certificationData, certificateFile = null) => {
    try {
      const result = await addCertification(certificationData, certificateFile);
      return result;
    } catch (error) {
      return { success: false, error: error.message };
    }
  };

  const handleViewCertificate = (cert) => {
    if (cert.link && cert.link.trim()) {
      Linking.openURL(cert.link).catch(() => {
        Alert.alert('Error', 'Could not open certificate file');
      });
    } else {
      Alert.alert('Info', 'No certificate file available');
    }
  };

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
      case 'active':
        return { icon: 'checkmark-circle', color: COLORS.accent.success, bg: COLORS.background.secondary };
      case 'rejected':
        return { icon: 'close-circle', color: COLORS.accent.error, bg: COLORS.background.secondary };
      case 'pending':
      default:
        return { icon: 'time', color: COLORS.accent.warning, bg: COLORS.background.secondary };
    }
  };

  if (loading) {
    return (
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-center py-8">
          <ActivityIndicator size="small" color={COLORS.primary.black} />
          <Text style={{ color: COLORS.text.secondary }} className="ml-2">Loading certificates...</Text>
        </View>
      </View>
    );
  }

  return (
    <>
      <View style={{ backgroundColor: COLORS.background.card }} className="rounded-xl p-4 mb-4">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center">
            <Ionicons name="ribbon-outline" size={18} color={COLORS.text.primary} />
            <Text style={{ color: COLORS.text.primary }} className="ml-2 font-semibold">Certificates</Text>
          </View>
          <TouchableOpacity onPress={handleAddCertification}>
            <Ionicons name="add-circle-outline" size={20} color={COLORS.primary.black} />
          </TouchableOpacity>
        </View>

        {error && (
          <View 
            style={{ 
              backgroundColor: '#FEF2F2', 
              borderColor: COLORS.accent.error + '40' 
            }} 
            className="border rounded-lg p-3 mb-3"
          >
            <Text style={{ color: COLORS.accent.error }} className="text-sm">{error}</Text>
          </View>
        )}

        {certifications.length > 0 ? (
          <View className="mt-2">
            {certifications.slice().reverse().map((cert, index) => {
              const statusBadge = getStatusBadge(cert.status);
              return (
                <View 
                  key={cert.id || `cert-${index}`} 
                  style={{ borderLeftColor: COLORS.primary.black }}
                  className="border-l-2 pl-4 pb-4 mb-4"
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-1">
                      <View className="flex-row items-center mb-1">
                        <Text 
                          style={{ color: COLORS.text.primary }} 
                          className="text-base font-semibold flex-1"
                        >
                          {cert.name}
                        </Text>
                        
                        {/* Status Badge */}
                        <View 
                          style={{ backgroundColor: statusBadge.bg }}
                          className="px-2 py-1 rounded-full flex-row items-center ml-2"
                        >
                          <Ionicons 
                            name={statusBadge.icon} 
                            size={12} 
                            color={statusBadge.color} 
                          />
                          <Text 
                            style={{ color: statusBadge.color }}
                            className="text-xs ml-1 capitalize"
                          >
                            {cert.status || 'pending'}
                          </Text>
                        </View>
                      </View>
                      
                      {cert.description && (
                        <Text style={{ color: COLORS.text.secondary }} className="text-sm mt-1">
                          {cert.description}
                        </Text>
                      )}
                      
                      {cert.link && cert.link.trim() && (
                        <TouchableOpacity
                          onPress={() => handleViewCertificate(cert)}
                          className="flex-row items-center mt-2"
                        >
                          <Ionicons name="document-text-outline" size={16} color={COLORS.primary.black} />
                          <Text 
                            style={{ color: COLORS.primary.black }} 
                            className="text-sm ml-1 underline"
                          >
                            View Certificate File
                          </Text>
                        </TouchableOpacity>
                      )}
                    </View>

                    {/* Delete button */}
                    <TouchableOpacity
                      onPress={() => handleDeleteCertification(cert)}
                      className="rounded-full w-6 h-6 items-center justify-center ml-3 border"
                      style={{ 
                        backgroundColor: COLORS.background.secondary,
                        borderColor: COLORS.border.light
                      }}
                    >
                      <Ionicons name="close" size={12} color={COLORS.accent.error} />
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <TouchableOpacity
            onPress={handleAddCertification}
            style={{ 
              backgroundColor: COLORS.background.secondary,
              borderColor: COLORS.border.medium 
            }}
            className="border border-dashed rounded-lg p-4"
          >
            <View className="flex-row items-center justify-center">
              <Ionicons name="add-circle-outline" size={16} color={COLORS.text.tertiary} />
              <Text style={{ color: COLORS.text.secondary }} className="text-sm ml-2">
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
