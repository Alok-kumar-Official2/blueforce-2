import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { uploadEmployerCompanyLogo } from '../../services/api/employerUploadApi';
import { showCompanyLogoPickerOptions } from '../../utils/fileUpload';

const CompanyLogoSection = ({ profileData, onRefresh }) => {
  const [uploading, setUploading] = useState(false);

  // Get logo URL from profile data
  const logoUrl = profileData?.company_logo_url || profileData?.logo_url;
  const hasLogo = !!logoUrl;

  const handleUploadLogo = () => {
    showCompanyLogoPickerOptions(
      async (image) => {
        try {
          setUploading(true);

          // Upload to API endpoint
          const result = await uploadEmployerCompanyLogo(image);

          // Refresh profile data to get updated logo URL
          if (onRefresh) {
            setTimeout(() => {
              onRefresh();
            }, 500);
          }

          Alert.alert('Success', 'Company logo updated successfully!');
        } catch (error) {
          console.error('Error uploading company logo:', error);
          Alert.alert('Error', error.message || 'Failed to upload company logo. Please try again.');
        } finally {
          setUploading(false);
        }
      },
      { aspect: [1, 1], quality: 0.8, allowsEditing: true }
    );
  };

  const handleViewLogo = () => {
    if (logoUrl) {
      // You can implement a modal to view the logo in full size
      Alert.alert('Company Logo', 'Logo viewing functionality can be enhanced with a modal.');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <MaterialIcons name="business" size={18} color="#4B5563" />
          <Text style={styles.title}>Company Logo</Text>
        </View>
        <TouchableOpacity onPress={handleUploadLogo} disabled={uploading}>
          <MaterialIcons 
            name={hasLogo ? "refresh" : "cloud-upload"} 
            size={20} 
            color="#3B82F6" 
          />
        </TouchableOpacity>
      </View>

      <View style={styles.logoContainer}>
        {hasLogo ? (
          <TouchableOpacity onPress={handleViewLogo} style={styles.logoImageContainer}>
            <Image source={{ uri: logoUrl }} style={styles.logoImage} />
            <View style={styles.logoOverlay}>
              <MaterialIcons name="visibility" size={24} color="#fff" />
            </View>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleUploadLogo} style={styles.placeholderContainer}>
            <MaterialIcons name="business" size={48} color="#9CA3AF" />
            <Text style={styles.placeholderText}>Upload Company Logo</Text>
            <Text style={styles.placeholderSubtext}>JPG, PNG • Max 2MB</Text>
          </TouchableOpacity>
        )}
      </View>

      {uploading && (
        <View style={styles.uploadingContainer}>
          <MaterialIcons name="cloud-upload" size={16} color="#3B82F6" />
          <Text style={styles.uploadingText}>Uploading logo...</Text>
        </View>
      )}

      {hasLogo && (
        <View style={styles.statusContainer}>
          <MaterialIcons name="check-circle" size={16} color="#10B981" />
          <Text style={styles.statusText}>Logo uploaded successfully</Text>
        </View>
      )}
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
    marginBottom: 16,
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
  logoContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  logoImageContainer: {
    position: 'relative',
    width: 120,
    height: 120,
    borderRadius: 12,
    overflow: 'hidden',
  },
  logoImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  logoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0,
  },
  placeholderContainer: {
    width: 120,
    height: 120,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  placeholderText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B7280',
    marginTop: 8,
    textAlign: 'center',
  },
  placeholderSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
    marginTop: 4,
    textAlign: 'center',
  },
  uploadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  uploadingText: {
    fontSize: 14,
    color: '#3B82F6',
    marginLeft: 8,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#10B981',
    marginLeft: 8,
  },
});

export default CompanyLogoSection;
