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

// Import ApplicationDetailsModal
const ApplicationDetailsModal = require('./ApplicationDetailsModal').default;

const EmployerApplicationsModal = ({ visible, onClose, job }) => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showApplicationDetails, setShowApplicationDetails] = useState(false);

  // Load applications when modal opens
  useEffect(() => {
    if (visible && job?.id) {
      loadApplications();
    }
  }, [visible, job?.id]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const response = await getEmployerApplications({
        job_id: job.id,
        page: 1,
        limit: 50,
        status: 'applied'
      });
      
      setApplications(response.data || []);
    } catch (error) {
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
      case 'accepted': return '#4CAF50';
      case 'rejected': return '#F44336';
      default: return '#666';
    }
  };

  const renderApplicationItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.applicationCard}
      onPress={() => handleApplicationPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.applicationHeader}>
        <View style={styles.avatarContainer}>
          <Text style={styles.avatarText}>
            {item.applicant?.name?.charAt(0)?.toUpperCase() || 'A'}
          </Text>
        </View>
        <View style={styles.applicationInfo}>
          <Text style={styles.applicantName}>{item.applicant?.name || 'Unknown Applicant'}</Text>
          <Text style={styles.applicantEmail}>{item.applicant?.email || 'No email'}</Text>
          <Text style={styles.applicantPhone}>{item.applicant?.phone || 'No phone'}</Text>
        </View>
        <View style={styles.applicationMeta}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status?.toUpperCase() || 'UNKNOWN'}</Text>
          </View>
          <Text style={styles.appliedDate}>{formatDate(item.applied_at)}</Text>
        </View>
      </View>
      
      <View style={styles.applicationFooter}>
        <View style={styles.jobInfo}>
          <Ionicons name="briefcase-outline" size={14} color="#666" />
          <Text style={styles.jobTitle}>{item.job?.title || 'Unknown Job'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={16} color="#666" />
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
      <Text style={styles.jobTitle}>{job?.title || 'Job Applications'}</Text>
      <Text style={styles.applicationCount}>
        {applications.length} {applications.length === 1 ? 'Application' : 'Applications'}
      </Text>
    </View>
  );

  if (!job) return null;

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
          <Text style={styles.headerTitle}>Job Applications</Text>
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
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(4),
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
    alignItems: 'center',
    marginBottom: verticalScale(12),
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
  appliedDate: {
    fontSize: moderateScale(10),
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
});

export default EmployerApplicationsModal;
