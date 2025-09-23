import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import { getEmployerApplications } from '../../services/api/employerApplicationApi';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

// Import ApplicationDetailsModal and StatusUpdateModal
const ApplicationDetailsModal = require('./ApplicationDetailsModal').default;
const ApplicationStatusUpdateModal = require('./ApplicationStatusUpdateModal').default;

const EmployerApplicationsModal = ({ visible, onClose, job }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showApplicationDetails, setShowApplicationDetails] = useState(false);
  const [showStatusUpdate, setShowStatusUpdate] = useState(false);

  // Load applications when modal opens
  useEffect(() => {
    if (visible) {
      loadApplications();
    }
  }, [visible, job?.id]);

  const loadApplications = async () => {
    try {
      setLoading(true);

      // If job is provided, filter by job_id, otherwise get all applications
      const params = {
        page: 1,
        limit: 50,
      };

      if (job?.id) {
        params.job_id = job.id;
      }

      console.log('Loading applications with params:', params);

      const response = await getEmployerApplications(params);

      console.log('Applications loaded:', response);

      // Handle the new API response format
      setApplications(response.data || []);
    } catch (error) {
      console.error('Error loading applications:', error);
      Alert.alert('Error', 'Failed to load applications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadApplications();
    setRefreshing(false);
  };

  const handleApplicationPress = (application) => {
    setSelectedApplication(application);
    setShowApplicationDetails(true);
  };

  const handleOpenStatusUpdate = (application) => {
    setSelectedApplication(application);
    setShowStatusUpdate(true);
  };

  const handleStatusUpdated = () => {
    // Refresh the applications list
    loadApplications();
  };

  const handleStatusUpdate = (applicationId, newStatus) => {
    // Update the application in the local state
    setApplications(prev =>
      prev.map(app =>
        app.id === applicationId
          ? { ...app, status: newStatus }
          : app
      )
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied': return '#2196F3';
      case 'reviewed': return '#FF9800';
      case 'shortlisted': return '#4CAF50';
      case 'interviewed': return '#9C27B0';
      case 'hired': return '#4CAF50';
      case 'rejected': return '#F44336';
      default: return '#666';
    }
  };

  const getStatusLabel = (status) => {
    switch (status?.toLowerCase()) {
      case 'applied': return 'Applied';
      case 'reviewed': return 'Reviewed';
      case 'shortlisted': return 'Shortlisted';
      case 'interviewed': return 'Interview Scheduled';
      case 'hired': return 'Hired';
      case 'rejected': return 'Rejected';
      default: return status || 'Applied';
    }
  };

  const formatJobLocation = (job) => {
    if (!job) return 'Location not specified';
    if (typeof job.location === 'object') {
      const parts = [job.location?.city, job.location?.region || job.location?.state, job.location?.country];
      return parts.filter(Boolean).join(', ');
    }
    return job.location || 'Location not specified';
  };

  const renderApplicationItem = ({ item }) => (
    <TouchableOpacity
      style={styles.applicationCard}
      onPress={() => handleApplicationPress(item)}
      activeOpacity={0.7}
    >
      {/* Header with applicant name and status */}
      <View style={styles.applicationHeader}>
        <View style={styles.applicantInfo}>
          <Text style={styles.applicantName} numberOfLines={2}>
            {item.applicant?.name || 'Unknown Applicant'}
          </Text>
          <Text style={styles.applicantEmail} numberOfLines={1}>
            {item.applicant?.email || 'No email provided'}
          </Text>
          <Text style={styles.jobTitle} numberOfLines={1}>
            {item.job?.title || 'Job Title Not Available'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>
            {getStatusLabel(item.status)}
          </Text>
        </View>
      </View>

      {/* Application details */}
      <View style={styles.applicationDetails}>
        <View style={styles.detailRow}>
          <Ionicons name="briefcase-outline" size={14} color="#666" />
          <Text style={styles.detailText} numberOfLines={1}>
            {item.job?.employment_type?.label || 'Full-time'}
          </Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={14} color="#666" />
          <Text style={styles.detailText} numberOfLines={1}>
            {formatJobLocation(item.job)}
          </Text>
        </View>
      </View>

      {/* Bottom row with date and action */}
      <View style={styles.bottomRow}>
        <Text style={styles.appliedDate}>
          Applied {formatDate(item.applied_at)}
        </Text>
        <TouchableOpacity
          style={styles.statusButton}
          onPress={(e) => {
            e.stopPropagation();
            handleOpenStatusUpdate(item);
          }}
          activeOpacity={0.7}
        >
          <Ionicons name="create-outline" size={16} color="#007AFF" />
          <Text style={styles.statusButtonText}>Update Status</Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Ionicons name="people-outline" size={64} color="#ccc" />
      <Text style={styles.emptyTitle}>No Applications Yet</Text>
      <Text style={styles.emptySubtitle}>
        Applications for this job will appear here when candidates apply.
      </Text>
    </View>
  );

  const renderHeader = () => (
    <View style={styles.headerInfo}>
      <Text style={styles.jobTitle}>
        {job?.title || 'All Job Applications'}
      </Text>
      <Text style={styles.applicationCount}>
        {applications.length} {applications.length === 1 ? 'Application' : 'Applications'}
      </Text>
    </View>
  );

  // Component can work with or without a specific job

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Ionicons name="close" size={24} color="#374151" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>
            {job ? 'Job Applications' : 'All Applications'}
          </Text>
          <View style={styles.placeholder} />
        </View>

        {/* Content */}
        {loading && applications.length === 0 ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.PRIMARY} />
            <Text style={styles.loadingText}>Loading applications...</Text>
          </View>
        ) : (
          <FlatList
            data={applications}
            renderItem={renderApplicationItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            ListHeaderComponent={renderHeader}
            ListEmptyComponent={renderEmpty}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={handleRefresh}
                colors={[Colors.PRIMARY]}
              />
            }
            showsVerticalScrollIndicator={false}
          />
        )}

        {/* Application Details Modal */}
        <ApplicationDetailsModal
          visible={showApplicationDetails}
          onClose={() => {
            setShowApplicationDetails(false);
            setSelectedApplication(null);
          }}
          applicationId={selectedApplication?.id}
          onStatusUpdate={handleStatusUpdate}
        />

        {/* Application Status Update Modal */}
        <ApplicationStatusUpdateModal
          visible={showStatusUpdate}
          onClose={() => {
            setShowStatusUpdate(false);
            setSelectedApplication(null);
          }}
          application={selectedApplication}
          onStatusUpdated={handleStatusUpdated}
        />
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  closeButton: {
    padding: scale(4),
  },
  headerTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#333',
  },
  placeholder: {
    width: scale(32),
  },
  headerInfo: {
    padding: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  jobTitle: {
    fontSize: moderateScale(14),
    color: '#666',
    marginTop: verticalScale(2),
  },
  applicationCount: {
    fontSize: moderateScale(14),
    color: '#666',
  },
  listContainer: {
    flexGrow: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(14),
    color: '#666',
  },
  applicationCard: {
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginVertical: verticalScale(6),
    padding: scale(16),
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#f0f0f0',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  applicationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: verticalScale(12),
  },
  applicantInfo: {
    flex: 1,
    marginRight: scale(12),
  },
  avatarContainer: {
    width: scale(48),
    height: scale(48),
    borderRadius: scale(24),
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: scale(12),
  },
  avatarText: {
    color: '#fff',
    fontSize: moderateScale(18),
    fontWeight: '600',
  },
  applicationInfo: {
    flex: 1,
  },
  applicantName: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(2),
  },
  applicantEmail: {
    fontSize: moderateScale(12),
    color: '#666',
    marginBottom: verticalScale(1),
  },
  applicantPhone: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  applicationMeta: {
    alignItems: 'flex-end',
  },
  statusBadge: {
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
    marginBottom: verticalScale(4),
  },
  statusText: {
    color: '#fff',
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  applicationDetails: {
    marginBottom: verticalScale(12),
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  detailText: {
    fontSize: moderateScale(12),
    color: '#666',
    marginLeft: scale(6),
    flex: 1,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  appliedDate: {
    fontSize: moderateScale(12),
    color: '#666',
  },
  applicationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  jobInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(32),
  },
  emptyTitle: {
    fontSize: moderateScale(18),
    fontWeight: '600',
    color: '#333',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    color: '#666',
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  // New styles for enhanced application cards
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  locationText: {
    fontSize: moderateScale(11),
    color: '#666',
    marginLeft: scale(4),
  },
  experienceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  experienceText: {
    fontSize: moderateScale(11),
    color: '#666',
    marginLeft: scale(4),
  },
  skillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: verticalScale(2),
  },
  skillsText: {
    fontSize: moderateScale(11),
    color: '#666',
    marginLeft: scale(4),
    flex: 1,
  },
  companyName: {
    fontSize: moderateScale(11),
    color: '#666',
    marginLeft: scale(4),
  },
  salaryInfo: {
    alignItems: 'flex-end',
  },
  salaryText: {
    fontSize: moderateScale(11),
    color: '#000',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  statusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    backgroundColor: '#F0F8FF',
    borderRadius: moderateScale(6),
    borderWidth: 1,
    borderColor: '#007AFF',
  },
  statusButtonText: {
    fontSize: moderateScale(10),
    color: '#007AFF',
    fontWeight: '500',
    marginLeft: scale(4),
  },
});

export default EmployerApplicationsModal;
