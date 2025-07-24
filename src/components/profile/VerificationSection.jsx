import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useProfile } from '../../hooks/useProfile';
import AddVerificationModal from './AddVerificationModal';

const VerificationBadge = ({ title, status, onDelete }) => (
  <View style={[
    styles.badge,
    { backgroundColor: status === 'Verified' ? '#E8FCF2' : '#FFFBEA' }
  ]}>
    <View style={styles.badgeContent}>
      <MaterialIcons 
        name={status === 'Verified' ? 'verified-user' : 'pending'} 
        size={16} 
        color={status === 'Verified' ? '#27AE60' : '#FEB43A'} 
      />
      <Text style={[
        styles.badgeText,
        { color: status === 'Verified' ? '#27AE60' : '#FEB43A' }
      ]}>
        {title} {status}
      </Text>
    </View>
  </View>
);

const VerificationSection = () => {
  const { profileData } = useProfile();
  const [showAddModal, setShowAddModal] = useState(false);
  const [verifications, setVerifications] = useState([
    {
      id: 'aadhaar',
      title: 'Aadhar',
      status: profileData?.verifications?.aadhaar ? 'Verified' : 'Pending',
    },
    {
      id: 'pan',
      title: 'PAN',
      status: profileData?.verifications?.pan ? 'Verified' : 'Pending',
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
      const existingIndex = prev.findIndex(v => v.id === newVerification.id);
      if (existingIndex >= 0) {
        const updated = [...prev];
        updated[existingIndex] = {
          id: newVerification.id,
          title: newVerification.title.replace(' Card', ''),
          status: newVerification.status,
        };
        return updated;
      } else {
        return [...prev, {
          id: newVerification.id,
          title: newVerification.title.replace(' Card', ''),
          status: newVerification.status,
        }];
      }
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="verified-user" size={18} color="#4B5563" />
          <Text style={styles.title}>Verifications</Text>
        </View>
        <TouchableOpacity onPress={() => setShowAddModal(true)}>
          <MaterialIcons name="add-circle-outline" size={20} color="#3B82F6" />
        </TouchableOpacity>
      </View>

      <View style={styles.badgeContainer}>
        {verifications.map((verification) => (
          <VerificationBadge
            key={verification.id}
            title={verification.title}
            status={verification.status}
            onDelete={() => handleDeleteVerification(verification.id, verification.title)}
          />
        ))}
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
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
    marginRight: 6,
  },
  deleteBadgeButton: {
    padding: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
});

export default VerificationSection;
