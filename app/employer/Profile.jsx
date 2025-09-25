import { Feather, Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Dimensions, Image, RefreshControl, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../constant/colors';
import DocumentUploadSection from '../../src/components/employer/DocumentUploadSection';
import EditProfileModal from '../../src/components/employer/EditProfileModal';
import { useAuth } from '../../src/contexts/AuthContext';
import { useEmployerProfile } from '../../src/hooks/useEmployerProfile';
import { useReferenceData } from '../../src/hooks/useReferenceData';
import { uploadEmployerCompanyLogo } from '../../src/services/api/employerUploadApi';
import { showCompanyLogoPickerOptions } from '../../src/utils/fileUpload';

const { width } = Dimensions.get('window');

// Wrapper component to handle auth state before calling hooks
const EmployerProfileWrapper = () => {
  const { userType } = useAuth();

  // Show loading while userType is being determined
  if (userType === null) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#000000' }}>Loading...</Text>
      </SafeAreaView>
    );
  }

  // If user is not employer, show redirecting message
  if (userType !== 'employer') {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: '#000000' }}>Redirecting...</Text>
      </SafeAreaView>
    );
  }

  // Only render the actual profile component if user is confirmed employer
  return <EmployerProfileContent />;
};

const EmployerProfileContent = () => {
  const { user, logout, userType } = useAuth();
  const router = useRouter();
  
  // All hooks must be called consistently - no conditional returns after this
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [showLogoModal, setShowLogoModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  // Now safe to call these hooks since we know userType is 'employer'
  const { profileData, loading, error, refetch, updateProfile } = useEmployerProfile();
  const { referenceData } = useReferenceData();

  // Get industry label from code
  const getIndustryLabel = (industryCode) => {
    if (!industryCode || !referenceData.industries) return 'Not specified';
    const industry = referenceData.industries.find(ind => ind.code === industryCode);
    return industry ? industry.label : industryCode;
  };

  // Handle authentication errors
  useEffect(() => {
    if (error && error.includes('Session expired')) {
      // The useEmployerProfile hook should handle the redirect, but as a backup:
      Alert.alert(
        'Session Expired',
        'Your session has expired. Please login again.',
        [
          {
            text: 'Login',
            onPress: () => router.replace('/auth/employer')
          }
        ],
        { cancelable: false }
      );
    }
  }, [error, router]);

  // Handle pull to refresh
  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch (error) {
      // Error already handled by context
    }
    setRefreshing(false);
  };

  // Use profile data or fallback to mock data - Updated to match your API structure
  const employerData = {
    name: profileData?.name || user?.name || 'Company Name',
    legalName: profileData?.legal_name || profileData?.name || 'Legal Company Name',
    email: profileData?.companyInfo?.email || user?.email || 'employer@company.com',
    industry: getIndustryLabel(profileData?.industry_code_fk),
    size: profileData?.size || 'Not specified',
    location: `${profileData?.companyInfo?.city || ''} ${profileData?.companyInfo?.state || ''}`.trim() || 'Company Address',
    fullAddress: profileData?.companyInfo?.companyAddress || 'Address not available',
    website: profileData?.companyInfo?.companyWebsite || 'www.company.com',
    founded: profileData?.companyInfo?.founded_year || 'Not specified',
    description: profileData?.companyInfo?.comapnyDescription || 'Company description not available', // Note: API has typo "comapnyDescription"
    contactPerson: profileData?.companyInfo?.contactPerson || user?.name || 'Contact Person',
    phoneNo: profileData?.companyInfo?.phoneNo || 'Phone not available',
    isAgency: profileData?.is_agency || false,
    rating: profileData?.rating || 0,
    hired: profileData?.hired || 0,
    avatar: (profileData?.name || user?.name || 'C').charAt(0).toUpperCase(),
    logoUrl: profileData?.documents?.company_logo?.storage_path
  };

  const stats = [
    { label: 'Total Jobs', value: profileData?.statistics?.jobs?.total?.toString() || '0', icon: 'briefcase' },
    { label: 'Active Jobs', value: profileData?.statistics?.jobs?.active?.toString() || '0', icon: 'trending-up' },
    { label: 'Applications', value: profileData?.statistics?.jobs?.jobApplications?.toString() || '0', icon: 'people' },
    { label: 'Hired', value: profileData?.hired?.toString() || '0', icon: 'checkmark-circle' }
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
          onPress: () => {
            // Simple instant logout - no async, no delays
            logout();
          }
        }
      ]
    );
  };

  const handleEditProfile = () => {
    setShowEditModal(true);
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
          // Error already handled by alert
          Alert.alert('Error', error.message || 'Failed to upload company logo. Please try again.');
        } finally {
          setUploadingLogo(false);
        }
      },
      { aspect: [1, 1], quality: 0.8, allowsEditing: true }
    );
  };

  if (loading && !profileData) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['left', 'right']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor={COLORS.text.primary}
            colors={[COLORS.text.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Header */}
        <View style={styles.profileHeader}>
          <View style={styles.profileImageContainer}>
            {employerData.logoUrl ? (
              <Image
                source={{ uri: employerData.logoUrl }}
                style={styles.profileImage}
                resizeMode="cover"
              />
            ) : (
              <View style={styles.placeholderContainer}>
                <Text style={styles.placeholderText}>
                  {employerData.avatar}
                </Text>
              </View>
            )}

            {/* Camera/Upload Button */}
            <TouchableOpacity
              style={styles.cameraButton}
              onPress={handleLogoUpload}
              disabled={uploadingLogo}
            >
              {uploadingLogo ? (
                <View style={styles.spinner}>
                  <Text style={styles.spinnerText}>⟳</Text>
                </View>
              ) : (
                <Ionicons
                  name="camera"
                  size={16}
                  color="#374151"
                />
              )}
            </TouchableOpacity>
          </View>

          {/* Upload Status */}
          {uploadingLogo && (
            <Text style={styles.uploadingText}>Uploading logo...</Text>
          )}

          <View style={styles.profileInfo}>
            <Text style={styles.companyName}>{employerData.name}</Text>
            <Text style={styles.contactPerson}>{employerData.contactPerson}</Text>
            <Text style={styles.email}>{employerData.email}</Text>
            
            {profileData?.verification_status?.is_verified && (
              <View style={styles.verifiedBadge}>
                <Ionicons name="checkmark-circle" size={16} color={COLORS.accent.success} />
                <Text style={styles.verifiedText}>Verified</Text>
              </View>
            )}
          </View>

          <TouchableOpacity style={styles.editButton} onPress={handleEditProfile}>
            <Feather name="edit-2" size={20} color={COLORS.text.primary} />
          </TouchableOpacity>
        </View>

        {/* Stats Section */}
        <View style={styles.statsContainer}>
          {stats.map((stat, index) => (
            <View key={index} style={styles.statItem}>
              <Ionicons name={stat.icon} size={20} color={COLORS.text.primary} />
              <Text style={styles.statValue}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>

        {/* Company Details */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="business-outline" size={20} color={COLORS.text.primary} />
            <Text style={styles.sectionTitle}>Company Information</Text>
          </View>
          
          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Legal Name:</Text>
              <Text style={styles.detailValue}>{employerData.legalName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Industry:</Text>
              <Text style={styles.detailValue}>{employerData.industry}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Company Size:</Text>
              <Text style={styles.detailValue}>{employerData.size} employees</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Founded:</Text>
              <Text style={styles.detailValue}>{employerData.founded}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Type:</Text>
              <Text style={styles.detailValue}>{employerData.isAgency ? 'Agency' : 'Direct Employer'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Location:</Text>
              <Text style={styles.detailValue}>{employerData.location}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Address:</Text>
              <Text style={styles.detailValue}>{employerData.fullAddress}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Website:</Text>
              <Text style={styles.detailValue}>{employerData.website}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Phone:</Text>
              <Text style={styles.detailValue}>{employerData.phoneNo}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Rating:</Text>
              <Text style={styles.detailValue}>{employerData.rating}/5</Text>
            </View>
          </View>

          {employerData.description !== 'Company description not available' && (
            <View style={styles.descriptionContainer}>
              <Text style={styles.descriptionTitle}>About Company</Text>
              <Text style={styles.descriptionText}>{employerData.description}</Text>
            </View>
          )}
        </View>

        {/* Documents Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Ionicons name="document-outline" size={20} color={COLORS.text.primary} />
            <Text style={styles.sectionTitle}>Documents</Text>
          </View>
          <Text style={styles.sectionSubtext}>Upload company documents for verification</Text>
          <DocumentUploadSection
            profileData={profileData}
            onRefresh={refetch}
          />
        </View>



        {/* Logout Button */}
        <TouchableOpacity 
          style={styles.logoutButton} 
          onPress={handleLogout}
        >
          <Ionicons name="log-out-outline" size={20} color={COLORS.accent.error} />
          <Text style={styles.logoutText}>
            Logout
          </Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>Blueforce Employer v1.0.0</Text>
        </View>
      </ScrollView>
      
      {/* Edit Profile Modal */}
      <EditProfileModal
        visible={showEditModal}
        onClose={() => setShowEditModal(false)}
        profileData={profileData}
        onUpdate={updateProfile}
      />
    </SafeAreaView>
  );
};

// Black and White Theme Styles (matching jobseeker profile)
const styles = {
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    paddingTop: 0,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 30,
    paddingTop: 0,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: COLORS.text.primary,
  },
  // Profile Header - More compact
  profileHeader: {
    backgroundColor: COLORS.background.card,
    paddingHorizontal: 20,
    paddingVertical: 8,
    paddingTop: 8,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  profileImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    marginRight: 14,
    position: 'relative',
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 6,
    borderRadius: 15,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  uploadingText: {
    fontSize: 12,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 4,
  },
  spinner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinnerText: {
    fontSize: 16,
    color: '#374151',
    fontWeight: 'bold',
    animation: 'spin 1s linear infinite',
  },
  placeholderContainer: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    backgroundColor: COLORS.primary.gray200,
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  profileInfo: {
    flex: 1,
  },
  companyName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginBottom: 3,
  },
  contactPerson: {
    fontSize: 15,
    color: COLORS.text.primary,
    marginBottom: 2,
  },
  email: {
    fontSize: 13,
    color: COLORS.text.secondary,
    marginBottom: 6,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primary.gray100,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  verifiedText: {
    color: COLORS.accent.success,
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 4,
  },
  editButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: COLORS.primary.gray100,
  },
  // Stats - More compact and grid layout  
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: COLORS.background.card,
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  statItem: {
    alignItems: 'center',
    width: '50%',
    paddingVertical: 8,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: 3,
  },
  statLabel: {
    fontSize: 11,
    color: COLORS.text.secondary,
    marginTop: 2,
    textAlign: 'center',
  },
  // Sections - More compact
  section: {
    backgroundColor: COLORS.background.card,
    marginTop: 4,
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginLeft: 8,
  },
  sectionSubtext: {
    fontSize: 13,
    color: COLORS.text.secondary,
    marginBottom: 8,
  },
  // Details - More compact
  detailsContainer: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  detailLabel: {
    fontSize: 13,
    color: COLORS.text.secondary,
    flex: 1,
  },
  detailValue: {
    fontSize: 13,
    color: COLORS.text.primary,
    fontWeight: '500',
    flex: 2,
    textAlign: 'right',
  },
  // Description
  descriptionContainer: {
    marginTop: 8,
  },
  descriptionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text.primary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 14,
    color: COLORS.text.secondary,
    lineHeight: 20,
  },
  // Menu Items
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border.light,
  },
  menuItemText: {
    fontSize: 16,
    color: COLORS.text.primary,
    marginLeft: 12,
    flex: 1,
  },
  // Logout Button
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background.card,
    marginTop: 8,
    marginHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.accent.error,
  },
  logoutText: {
    fontSize: 16,
    color: COLORS.accent.error,
    fontWeight: '600',
    marginLeft: 8,
  },
  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    color: COLORS.text.secondary,
  },
};

export default EmployerProfileWrapper;
