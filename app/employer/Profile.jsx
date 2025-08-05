import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Dimensions, Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../assets/Colors';
import { useAuth } from '../../src/contexts/AuthContext';
import { useStyles } from '../../src/hooks/useStyles';

const { width } = Dimensions.get('window');

const EmployerProfile = () => {
  const { user, logout } = useAuth();
  const router = useRouter();
  const globalStyles = useStyles();

  // Combine global styles with local styles for easy access
  const styles = {
    ...globalStyles.common,
    ...globalStyles.components,
    // Add any missing styles inline
    logoImageContainer: globalStyles.components.logoImageContainer || {
      width: '100%', height: '100%', borderRadius: 35, overflow: 'hidden', position: 'relative'
    },
    logoImage: { width: '100%', height: '100%' },
    uploadingOverlay: globalStyles.components.uploadingOverlay || {
      position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', borderRadius: 35
    },
    uploadingText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  };

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showLogoModal, setShowLogoModal] = useState(false);

  // Import components dynamically to avoid IDE auto-removal
  const DocumentUploadSection = require('../../src/components/employer/DocumentUploadSection').default;
  const CompanyLogoViewModal = require('../../src/components/employer/CompanyLogoViewModal').default;
  const { useEmployerProfile } = require('../../src/hooks/useEmployerProfile');
  const { uploadEmployerCompanyLogo } = require('../../src/services/api/employerUploadApi');
  const { showCompanyLogoPickerOptions } = require('../../src/utils/fileUpload');

  // Get employer profile data
  const { profileData, loading, error, refetch } = useEmployerProfile();

  // Use profile data or fallback to mock data
  const employerData = {
    name: profileData?.name || user?.name || 'Company Name',
    email: user?.email || 'employer@company.com',
    company: profileData?.legal_name || profileData?.name || 'Tech Solutions Inc',
    industry: profileData?.industry_code_fk || 'Technology',
    location: profileData?.address || 'Company Address',
    website: profileData?.website || 'www.company.com',
    employees: profileData?.size || '50-100',
    founded: '2015',
    description: profileData?.description || 'Company description',
    avatar: (profileData?.name || user?.name || 'C').charAt(0).toUpperCase()
  };

  const stats = [
    { label: 'Active Jobs', value: '5', icon: 'briefcase' },
    { label: 'Total Applications', value: '124', icon: 'people' },
    { label: 'Hired Candidates', value: '12', icon: 'checkmark-circle' },
    { label: 'Company Rating', value: '4.8', icon: 'star' }
  ];

  const menuItems = [
    { title: 'Company Information', icon: 'business', action: () => console.log('Company Info') },
    { title: 'Job Preferences', icon: 'settings', action: () => console.log('Job Preferences') },
    { title: 'Billing & Subscription', icon: 'card', action: () => console.log('Billing') },
    { title: 'Team Management', icon: 'people', action: () => console.log('Team Management') },
    { title: 'Analytics & Reports', icon: 'analytics', action: () => console.log('Analytics') },
    { title: 'Notifications', icon: 'notifications', action: () => console.log('Notifications') },
    { title: 'Help & Support', icon: 'help-circle', action: () => console.log('Help') },
    { title: 'Privacy Policy', icon: 'shield-checkmark', action: () => console.log('Privacy') },
    { title: 'Terms of Service', icon: 'document-text', action: () => console.log('Terms') }
  ];

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              setIsLoggingOut(true);
              await logout();
              router.push('/');
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'Failed to logout. Please try again.');
            } finally {
              setIsLoggingOut(false);
            }
          }
        }
      ]
    );
  };

  const handleLogoUpload = () => {
    showCompanyLogoPickerOptions(
      async (image) => {
        try {
          setUploadingLogo(true);

          // Upload to API endpoint
          const result = await uploadEmployerCompanyLogo(image);

          // Refresh profile data to get updated logo URL
          setTimeout(() => {
            refetch();
          }, 500);

          Alert.alert('Success', 'Company logo updated successfully!');
        } catch (error) {
          console.error('Error uploading company logo:', error);
          Alert.alert('Error', error.message || 'Failed to upload company logo. Please try again.');
        } finally {
          setUploadingLogo(false);
        }
      },
      { aspect: [1, 1], quality: 0.8, allowsEditing: true }
    );
  };

  const handleViewLogo = () => {
    const logoUrl = profileData?.company_logo_url || profileData?.logo_url;
    if (logoUrl) {
      setShowLogoModal(true);
    }
  };



  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      {/* Profile Header */}
      <View style={styles.profileHeader}>
        <View style={styles.avatarContainer}>
          {(profileData?.company_logo_url || profileData?.logo_url) ? (
            <TouchableOpacity onPress={handleViewLogo} style={styles.logoImageContainer}>
              <Image
                source={{ uri: profileData.company_logo_url || profileData.logo_url }}
                style={styles.logoImage}
                resizeMode="cover"
              />
              {uploadingLogo && (
                <View style={styles.uploadingOverlay}>
                  <Text style={styles.uploadingText}>Uploading...</Text>
                </View>
              )}
              <TouchableOpacity onPress={handleLogoUpload} style={styles.logoEditOverlay}>
                <MaterialIcons name="camera-alt" size={16} color="#fff" />
              </TouchableOpacity>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleLogoUpload} style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>{employerData.avatar}</Text>
              <View style={styles.logoEditOverlay}>
                <MaterialIcons name="camera-alt" size={16} color="#fff" />
              </View>
            </TouchableOpacity>
          )}
        </View>
        <View style={styles.profileInfo}>
          <Text style={styles.profileName}>{employerData.name}</Text>
          <Text style={styles.profileEmail}>{employerData.email}</Text>
          <Text style={styles.companyName}>{employerData.company}</Text>
          <View style={styles.locationContainer}>
            <Ionicons name="location-outline" size={14} color="#666" />
            <Text style={styles.locationText}>{employerData.location}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.editButton}>
          <Ionicons name="create-outline" size={20} color={Colors.PRIMARY} />
        </TouchableOpacity>
      </View>

      {/* Company Info Card */}
      <View style={styles.companyCard}>
        <Text style={styles.cardTitle}>Company Overview</Text>
        <View style={styles.companyDetails}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Industry:</Text>
            <Text style={styles.detailValue}>{employerData.industry}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Company Size:</Text>
            <Text style={styles.detailValue}>{employerData.employees} employees</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Founded:</Text>
            <Text style={styles.detailValue}>{employerData.founded}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Website:</Text>
            <Text style={[styles.detailValue, styles.linkText]}>{employerData.website}</Text>
          </View>
        </View>
        <Text style={styles.companyDescription}>{employerData.description}</Text>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsContainer}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <Ionicons name={stat.icon} size={24} color={Colors.PRIMARY} />
            <Text style={styles.statValue}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Document Upload Section */}
      <DocumentUploadSection
        profileData={profileData}
        onRefresh={refetch}
      />

      {/* Menu Items */}
      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <TouchableOpacity key={index} style={styles.menuItem} onPress={item.action}>
            <View style={styles.menuItemLeft}>
              <Ionicons name={item.icon} size={20} color="#666" />
              <Text style={styles.menuItemText}>{item.title}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color="#ccc" />
          </TouchableOpacity>
        ))}
      </View>

      {/* Logout Button */}
      <TouchableOpacity 
        style={styles.logoutButton} 
        onPress={handleLogout}
        disabled={isLoggingOut}
      >
        <Ionicons name="log-out-outline" size={20} color="#F44336" />
        <Text style={styles.logoutText}>
          {isLoggingOut ? 'Logging out...' : 'Logout'}
        </Text>
      </TouchableOpacity>

      {/* App Info */}
      <View style={styles.appInfo}>
        <Text style={styles.appInfoText}>Blueforce Employer v1.0.0</Text>
        <Text style={styles.appInfoText}>© 2024 Blueforce. All rights reserved.</Text>
      </View>
      </ScrollView>

      {/* Company Logo View Modal */}
      <CompanyLogoViewModal
        visible={showLogoModal}
        logoUrl={profileData?.company_logo_url || profileData?.logo_url}
        companyName={employerData.company}
        onClose={() => setShowLogoModal(false)}
        onReplace={() => {
          setShowLogoModal(false);
          handleLogoUpload();
        }}
      />
    </SafeAreaView>
  );
};

// Styles are now handled by useStyles() hook
// const localStyles = {
//   safeArea: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   container: {
//     flex: 1,
//     backgroundColor: '#f5f5f5',
//   },
//   profileHeader: {
//     backgroundColor: '#fff',
//     flexDirection: 'row',
//     padding: 20,
//     alignItems: 'center',
//     marginBottom: 0,
//   },
//   scrollContent: {
//     paddingTop: 0,
//   },
//   avatarContainer: {
//     width: 70,
//     height: 70,
//     borderRadius: 35,
//     backgroundColor: Colors.PRIMARY,
//     justifyContent: 'center',
//     alignItems: 'center',
//     marginRight: 16,
//   },
//   avatarText: {
//     color: '#fff',
//     fontSize: 28,
//     fontWeight: 'bold',
//   },
//   avatarPlaceholder: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 35,
//     backgroundColor: Colors.PRIMARY,
//     justifyContent: 'center',
//     alignItems: 'center',
//     position: 'relative',
//   },
//   logoImageContainer: {
//     width: '100%',
//     height: '100%',
//     borderRadius: 35,
//     overflow: 'hidden',
//     position: 'relative',
//   },
//   logoImage: {
//     width: '100%',
//     height: '100%',
//   },
//   logoEditOverlay: {
//     position: 'absolute',
//     bottom: 2,
//     right: 2,
//     backgroundColor: 'rgba(0,0,0,0.7)',
//     borderRadius: 12,
//     padding: 4,
//   },
//   uploadingOverlay: {
//     position: 'absolute',
//     top: 0,
//     left: 0,
//     right: 0,
//     bottom: 0,
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     justifyContent: 'center',
//     alignItems: 'center',
//     borderRadius: 35,
//   },
//   uploadingText: {
//     color: '#fff',
//     fontSize: 12,
//     fontWeight: '500',
//   },
//   profileInfo: {
//     flex: 1,
//   },
//   profileName: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 4,
//   },
//   profileEmail: {
//     fontSize: 14,
//     color: '#666',
//     marginBottom: 4,
//   },
//   companyName: {
//     fontSize: 16,
//     fontWeight: '600',
//     color: Colors.PRIMARY,
//     marginBottom: 4,
//   },
//   locationContainer: {
//     flexDirection: 'row',
//     alignItems: 'center',
//   },
//   locationText: {
//     fontSize: 14,
//     color: '#666',
//     marginLeft: 4,
//   },
//   editButton: {
//     padding: 8,
//   },
//   companyCard: {
//     backgroundColor: '#fff',
//     padding: 20,
//     marginBottom: 8,
//   },
//   cardTitle: {
//     fontSize: 18,
//     fontWeight: 'bold',
//     color: '#333',
//     marginBottom: 16,
//   },
//   companyDetails: {
//     marginBottom: 16,
//   },
//   detailRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 8,
//   },
//   detailLabel: {
//     fontSize: 14,
//     color: '#666',
//     flex: 1,
//   },
//   detailValue: {
//     fontSize: 14,
//     color: '#333',
//     fontWeight: '500',
//     flex: 1,
//     textAlign: 'right',
//   },
//   linkText: {
//     color: Colors.PRIMARY,
//   },
//   companyDescription: {
//     fontSize: 14,
//     color: '#666',
//     lineHeight: 20,
//   },
//   statsContainer: {
//     flexDirection: 'row',
//     flexWrap: 'wrap',
//     paddingHorizontal: 8,
//     marginBottom: 8,
//   },
//   statCard: {
//     width: (width - 48) / 2,
//     backgroundColor: '#fff',
//     borderRadius: 12,
//     padding: 16,
//     margin: 8,
//     alignItems: 'center',
//     elevation: 2,
//     shadowColor: '#000',
//     shadowOffset: { width: 0, height: 2 },
//     shadowOpacity: 0.1,
//     shadowRadius: 4,
//   },
//   statValue: {
//     fontSize: 20,
//     fontWeight: 'bold',
//     color: '#333',
//     marginTop: 8,
//     marginBottom: 4,
//   },
//   statLabel: {
//     fontSize: 12,
//     color: '#666',
//     textAlign: 'center',
//   },
//   menuContainer: {
//     backgroundColor: '#fff',
//     marginBottom: 8,
//   },
//   menuItem: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     paddingHorizontal: 20,
//     paddingVertical: 16,
//     borderBottomWidth: 1,
//     borderBottomColor: '#f0f0f0',
//   },
//   menuItemLeft: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     flex: 1,
//   },
//   menuItemText: {
//     fontSize: 16,
//     color: '#333',
//     marginLeft: 12,
//   },
//   logoutButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#fff',
//     marginHorizontal: 16,
//     marginVertical: 8,
//     paddingVertical: 16,
//     borderRadius: 8,
//     borderWidth: 1,
//     borderColor: '#F44336',
//   },
//   logoutText: {
//     fontSize: 16,
//     color: '#F44336',
//     fontWeight: '600',
//     marginLeft: 8,
//   },
//   appInfo: {
//     alignItems: 'center',
//     paddingVertical: 20,
//   },
//   appInfoText: {
//     fontSize: 12,
//     color: '#999',
//     marginBottom: 4,
// }};

export default EmployerProfile;
