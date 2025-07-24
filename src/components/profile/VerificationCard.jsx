import { MaterialIcons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useProfile } from '../../hooks/useProfile';

const DocumentCard = ({
  title,
  status,
  description,
  backgroundColor,
  statusColor,
  onDelete,
  showDelete = true
}) => (
  <View style={[styles.card, { backgroundColor }]}>
    <View style={styles.cardHeader}>
      <Text style={styles.cardTitle}>{title}</Text>
      <View style={styles.cardRightSection}>
        <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
          <Text style={styles.statusText}>{status}</Text>
        </View>
        {showDelete && (
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={onDelete}
            activeOpacity={0.7}
          >
            <MaterialIcons name="delete-outline" size={20} color="#EF4444" />
          </TouchableOpacity>
        )}
      </View>
    </View>
    <Text style={styles.cardDesc}>{description}</Text>
  </View>
);

const VerificationScreen = () => {
  const { profileData } = useProfile();
  const [showAddModal, setShowAddModal] = useState(false);
  const [verifications, setVerifications] = useState([
    {
      id: 'aadhaar',
      title: 'Aadhar Card',
      status: profileData?.verifications?.aadhaar ? 'Verified' : 'Pending',
      description: 'Government issued identity verification',
      backgroundColor: profileData?.verifications?.aadhaar ? '#E8FCF2' : '#FFFBEA',
      statusColor: profileData?.verifications?.aadhaar ? '#27AE60' : '#FEB43A',
    },
    {
      id: 'pan',
      title: 'PAN Card',
      status: profileData?.verifications?.pan ? 'Verified' : 'Pending',
      description: 'Income tax department identity verification',
      backgroundColor: profileData?.verifications?.pan ? '#E8FCF2' : '#FFFBEA',
      statusColor: profileData?.verifications?.pan ? '#27AE60' : '#FEB43A',
    }
  ]);

  const handleDeleteVerification = (verificationId, title) => {
    Alert.alert(
      'Delete Verification',
      `Are you sure you want to delete ${title}?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setVerifications(prev => prev.filter(v => v.id !== verificationId));
          },
        },
      ]
    );
  };

  const handleAddVerification = (newVerification) => {
    setVerifications(prev => {
      // Check if verification already exists
      const existingIndex = prev.findIndex(v => v.id === newVerification.id);
      if (existingIndex >= 0) {
        // Update existing verification
        const updated = [...prev];
        updated[existingIndex] = newVerification;
        return updated;
      } else {
        // Add new verification
        return [...prev, newVerification];
      }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="verified-user" size={24} color="#4B5563" />
          <Text style={styles.heading}>Verifications</Text>
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddModal(true)}
          activeOpacity={0.8}
        >
          <MaterialIcons name="add" size={20} color="#fff" />
          <Text style={styles.addButtonText}>Add Verification</Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {verifications.map((verification) => (
          <DocumentCard
            key={verification.id}
            title={verification.title}
            status={verification.status}
            description={verification.description}
            backgroundColor={verification.backgroundColor}
            statusColor={verification.statusColor}
            onDelete={() => handleDeleteVerification(verification.id, verification.title)}
          />
        ))}
      </ScrollView>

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
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    margin: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  heading: {
    fontSize: 20,
    fontWeight: '600',
    marginLeft: 8,
    color: '#1F2937',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1D4ED8',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 25,
    shadowColor: '#1D4ED8',
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  scrollContainer: {
    maxHeight: 400,
  },
  card: {
    padding: 20,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    flex: 1,
  },
  cardRightSection: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginRight: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  deleteButton: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  cardDesc: {
    color: '#6B7280',
    fontSize: 14,
    lineHeight: 20,
  },
});

export default VerificationScreen;
