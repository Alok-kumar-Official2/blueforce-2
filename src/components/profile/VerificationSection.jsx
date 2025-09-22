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
import { COLORS } from '../../../constant/colors';
import { useProfile } from '../../hooks/useProfile';
import AddVerificationModal from './AddVerificationModal';

const VerificationBadge = ({ title, status, onView, hasDocument }) => {
  const getStatusConfig = (status) => {
    switch (status) {
      case 'Verified':
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.accent.success,
          icon: 'verified-user'
        };
      case 'Pending Admin Review':
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.accent.warning,
          icon: 'hourglass-empty'
        };
      case 'Not Uploaded':
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.accent.error,
          icon: 'error-outline'
        };
      default:
        return {
          backgroundColor: COLORS.background.secondary,
          color: COLORS.text.tertiary,
          icon: 'help-outline'
        };
    }
  };

  const statusConfig = getStatusConfig(status);

  return (
    <TouchableOpacity
      style={[
        styles.badge,
        { 
          backgroundColor: statusConfig.backgroundColor,
          borderColor: COLORS.border.light
        }
      ]}
      onPress={hasDocument ? onView : undefined}
      disabled={!hasDocument}
    >
      <View style={styles.badgeContent}>
        <MaterialIcons
          name={statusConfig.icon}
          size={16}
          color={statusConfig.color}
        />
        <Text style={[
          styles.badgeText,
          { color: COLORS.text.primary }
        ]}>
          {title}
        </Text>
        <Text style={[
          styles.statusText,
          { color: statusConfig.color }
        ]}>
          {status}
        </Text>
        {hasDocument && (
          <MaterialIcons
            name="visibility"
            size={14}
            color={statusConfig.color}
            style={{ marginLeft: 6 }}
          />
        )}
      </View>
    </TouchableOpacity>
  );
};

const VerificationSection = () => {
  const { profileData, refetch } = useProfile();
  const [showAddModal, setShowAddModal] = useState(false);

  // Get verification status and document URLs from profile data
  const getVerifications = () => {
    return [
      {
        id: 'aadhaar',
        title: 'Aadhar',
        status: getVerificationStatus(profileData?.verifications?.aadhaar, profileData?.aadharUrl),
        documentUrl: profileData?.aadharUrl,
        hasDocument: !!profileData?.aadharUrl,
      },
      {
        id: 'pan',
        title: 'PAN',
        status: getVerificationStatus(profileData?.verifications?.pan, profileData?.panUrl),
        documentUrl: profileData?.panUrl,
        hasDocument: !!profileData?.panUrl,
      }
    ];
  };

  // Determine verification status based on document upload and admin verification
  const getVerificationStatus = (isAdminVerified, documentUrl) => {
    if (isAdminVerified === true) {
      return 'Verified';                    // Admin has verified the document
    } else if (documentUrl) {
      return 'Pending Admin Review';        // Document uploaded, waiting for admin verification
    } else {
      return 'Not Uploaded';               // No document uploaded yet
    }
  };

  const handleViewDocument = async (documentUrl, title) => {
    if (!documentUrl) {
      Alert.alert('No Document', `No ${title} document found.`);
      return;
    }

    try {
      const supported = await Linking.canOpenURL(documentUrl);
      if (supported) {
        await Linking.openURL(documentUrl);
      } else {
        Alert.alert('Error', `Cannot open ${title} document. Please try again later.`);
      }
    } catch (error) {
      console.error('Error opening document:', error);
      Alert.alert('Error', `Failed to open ${title} document.`);
    }
  };

  const handleAddVerification = async (newVerification) => {
    // After successful upload, refresh profile data to get updated URLs
    try {
      await refetch();
      Alert.alert('Success', 'Document uploaded successfully! Your verification status will be updated after review.');
    } catch (error) {
      console.error('Error refreshing profile:', error);
      // Still show success since upload was successful
      Alert.alert('Success', 'Document uploaded successfully! Please refresh to see updates.');
    }
  };

  const verifications = getVerifications();

  return (
    <View style={[styles.container, { backgroundColor: COLORS.background.card }]}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="verified-user" size={18} color={COLORS.text.primary} />
          <Text style={[styles.title, { color: COLORS.text.primary }]}>Verifications</Text>
        </View>
        <TouchableOpacity onPress={() => setShowAddModal(true)}>
          <MaterialIcons name="add-circle-outline" size={20} color={COLORS.primary.black} />
        </TouchableOpacity>
      </View>

      <View style={styles.badgeContainer}>
        {verifications.map((verification) => (
          <VerificationBadge
            key={verification.id}
            title={verification.title}
            status={verification.status}
            hasDocument={verification.hasDocument}
            onView={() => handleViewDocument(verification.documentUrl, verification.title)}
          />
        ))}
      </View>

      {/* Show upload prompt and status information */}
      <View style={styles.infoSection}>
        {!verifications.some(v => v.hasDocument) ? (
          <View style={[styles.uploadPrompt, { 
            backgroundColor: COLORS.background.secondary, 
            borderColor: COLORS.border.medium 
          }]}>
            <MaterialIcons name="cloud-upload" size={24} color={COLORS.primary.black} />
            <Text style={[styles.promptTitle, { color: COLORS.text.primary }]}>Upload Required Documents</Text>
            <Text style={[styles.promptText, { color: COLORS.text.secondary }]}>
              Please upload your Aadhar and PAN documents to complete identity verification
            </Text>
            <TouchableOpacity
              style={[styles.uploadButton, { backgroundColor: COLORS.primary.black }]}
              onPress={() => setShowAddModal(true)}
            >
              <Text style={[styles.uploadButtonText, { color: COLORS.primary.white }]}>Upload Documents</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={[styles.statusInfo, { backgroundColor: COLORS.background.secondary }]}>
            <MaterialIcons name="info" size={20} color={COLORS.primary.black} />
            <View style={styles.statusTextContainer}>
              <Text style={[styles.statusTitle, { color: COLORS.text.primary }]}>Verification Process</Text>
              <Text style={[styles.statusDescription, { color: COLORS.text.secondary }]}>
                Documents uploaded will be reviewed by BlueForce admin within 24-48 hours.
                You'll be notified once verification is complete.
              </Text>
            </View>
          </View>
        )}
      </View>

      <AddVerificationModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onAdd={handleAddVerification}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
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
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  deleteBadgeButton: {
    padding: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  infoSection: {
    marginTop: 16,
  },
  uploadPrompt: {
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  promptTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 4,
  },
  promptText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 16,
  },
  uploadButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  uploadButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  statusInfo: {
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
    marginBottom: 4,
  },
  statusDescription: {
    fontSize: 13,
    lineHeight: 18,
  },
});

export default VerificationSection;
