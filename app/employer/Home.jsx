import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../../constant/colors';
import ApplicationDetailsModal from '../../src/components/employer/ApplicationDetailsModal';
import { useEmployerProfile } from '../../src/hooks/useEmployerProfile';
import { getEmployerApplications } from '../../src/services/api/employerApplicationApi';
import { getEmployerJobs } from '../../src/services/api/employerJobApi';

const EmployerHome = () => {
  const router = useRouter();
  const { profileData: employerProfile } = useEmployerProfile();
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalApplications: 0,
    newApplications: 0,
    shortlisted: 0,
    interviewed: 0,
    activeJobs: 0,
    draftJobs: 0
  });
  
  // Application details modal state
  const [showApplicationDetails, setShowApplicationDetails] = useState(false);
  const [selectedApplicationId, setSelectedApplicationId] = useState(null);

  useEffect(() => {
    loadApplications();
  }, []);

    const loadApplications = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load jobs first to get accurate stats
      const jobsResponse = await getEmployerJobs({ page: 1, limit: 50 });
      const jobsData = jobsResponse.data || [];

      // Load applications using the same parameters as EmployerApplicationsModal
      const applicationsResponse = await getEmployerApplications({ 
        page: 1, 
        limit: 50  // Same as EmployerApplicationsModal
      });
      const applicationsData = applicationsResponse.data || [];

      // If we have fewer than 3 applications, try to load more from page 2
      let allApplications = [...applicationsData];
      if (applicationsData.length < 3 && applicationsResponse.pagination?.total > applicationsData.length) {
        try {
          const secondPageResponse = await getEmployerApplications({ page: 2, limit: 50 });
          const secondPageData = secondPageResponse.data || [];
          allApplications = [...applicationsData, ...secondPageData];
        } catch (secondPageError) {
          // Could not load second page of applications
        }
      }
      
      setApplications(allApplications);

      // Calculate stats using the same logic as Jobs tab
      const activeJobs = jobsData.filter(job =>
        job.published_at && (!job.expires_at || new Date(job.expires_at) > new Date())
      ).length;
      
      const draftJobs = jobsData.filter(job =>
        !job.published_at || (job.expires_at && new Date(job.expires_at) <= new Date())
      ).length;

      // Calculate total applications from jobs data (more accurate)
      const totalApplicationsFromJobs = jobsData.reduce((sum, job) => sum + (job.application_count || 0), 0);

      const statsData = {
        totalApplications: totalApplicationsFromJobs || applicationsResponse.pagination?.total || allApplications.length,
        newApplications: allApplications.filter(app => app.status === 'applied' || app.status === 'pending').length,
        shortlisted: allApplications.filter(app => app.status === 'shortlisted').length,
        interviewed: allApplications.filter(app => app.status === 'interviewed').length,
        activeJobs: activeJobs,
        draftJobs: draftJobs
      };
      setStats(statsData);

    } catch (err) {
      setError(err.message || 'Failed to load data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'applied': return '#FF9800';
      case 'shortlisted': return '#2196F3';
      case 'interviewed': return '#9C27B0';
      case 'selected': return '#4CAF50';
      case 'rejected': return '#F44336';
      default: return COLORS.text.secondary;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'applied': return 'New';
      case 'shortlisted': return 'Shortlisted';
      case 'interviewed': return 'Interviewed';
      case 'selected': return 'Selected';
      case 'rejected': return 'Rejected';
      default: return status;
    }
  };

  const formatTimeAgo = (dateString) => {
    if (!dateString) return 'Unknown';
    
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
      const diffInDays = Math.floor(diffInHours / 24);

      if (diffInHours < 1) return 'Just now';
      if (diffInHours < 24) return `${diffInHours}h ago`;
      if (diffInDays === 1) return 'Yesterday';
      if (diffInDays < 7) return `${diffInDays}d ago`;
      return date.toLocaleDateString();
    } catch {
      return 'Unknown';
    }
  };

  const getInitials = (name) => {
    if (!name) return '??';
    return name.split(' ').map(word => word[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleViewProfile = (applicationId) => {
    setSelectedApplicationId(applicationId);
    setShowApplicationDetails(true);
  };

  const handleStatusUpdated = () => {
    // Refresh applications when status is updated
    loadApplications();
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.loadingText}>Loading applications...</Text>
      </View>
    );
  }

  return (
    <>
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadApplications(true)}
            colors={[COLORS.primary]}
          />
        }
      >
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>
          Welcome back{employerProfile?.name ? `, ${employerProfile.name}` : ''}!
        </Text>
        <Text style={styles.welcomeSubtitle}>
          You have {stats.newApplications} new application{stats.newApplications !== 1 ? 's' : ''} to review
        </Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity 
            style={styles.primaryButton}
            onPress={() => router.push('/employer/Jobs')}
          >
            <Text style={styles.primaryButtonText}>Post New Job</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.secondaryButton}
            onPress={() => router.push('/employer/Jobs')}
          >
            <Text style={styles.secondaryButtonText}>View All Jobs</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.statsContainer}>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => router.push('/employer/Jobs')}
        >
          <Ionicons name="people" size={16} color={COLORS.primary} />
          <Text style={styles.statNumber}>{stats.newApplications}</Text>
          <Text style={styles.statLabel}>New</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => router.push('/employer/Jobs')}
        >
          <Ionicons name="briefcase" size={16} color="#4CAF50" />
          <Text style={styles.statNumber}>{stats.activeJobs}</Text>
          <Text style={styles.statLabel}>Active</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.statCard}
          onPress={() => router.push('/employer/Jobs')}
        >
          <Ionicons name="document" size={16} color="#FF9800" />
          <Text style={styles.statNumber}>{stats.totalApplications}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Applications</Text>
        <TouchableOpacity onPress={() => router.push('/employer/Jobs')}>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadApplications()}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!error && applications.length === 0 && !loading && (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={64} color={COLORS.text.secondary} />
          <Text style={styles.emptyTitle}>No Applications Yet</Text>
          <Text style={styles.emptySubtitle}>When candidates apply to your jobs, they'll appear here</Text>
        </View>
      )}

      {applications.slice(0, 5).map((application, index) => (
        <View key={application.id || index} style={styles.applicationCard}>
          <View style={styles.applicationHeader}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>
                {getInitials(
                  application.applicant?.name || 
                  application.jobseeker?.name || 
                  application.candidate_name ||
                  'User'
                )}
              </Text>
            </View>
            <View style={styles.applicationInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.applicantName}>
                  {application.applicant?.name || 
                   application.jobseeker?.name || 
                   application.candidate_name || 
                   `Candidate ${index + 1}`}
                </Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(application.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(application.status)}</Text>
                </View>
              </View>
              <Text style={styles.applicantTitle}>
                {application.applicant?.headline || 
                 application.jobseeker?.headline || 
                 application.candidate_title || 
                 'Professional'}
              </Text>
              {(application.applicant?.email) && (
                <View style={styles.locationRow}>
                  <Ionicons name="mail-outline" size={12} color={COLORS.text.secondary} />
                  <Text style={styles.locationText}>
                    {application.applicant.email}
                  </Text>
                </View>
              )}
              <View style={styles.appliedForRow}>
                <Ionicons name="briefcase-outline" size={12} color={COLORS.text.secondary} />
                <Text style={styles.appliedForText}>
                  Applied for: {application.job?.title || application.job_title || 'Job Position'}
                </Text>
              </View>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={12} color={COLORS.text.secondary} />
                <Text style={styles.timeText}>{formatTimeAgo(application.applied_at || application.created_at)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.viewProfileButton}
              onPress={() => handleViewProfile(application.id)}
            >
              <Ionicons name="eye" size={14} color={COLORS.background.primary} />
              <Text style={styles.viewProfileText}>View Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.messageButton}
              onPress={() => Alert.alert('Coming Soon', 'Messaging functionality will be available soon!')}
            >
              <Ionicons name="chatbubble-outline" size={14} color={COLORS.primary} />
              <Text style={styles.messageText}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
      </ScrollView>
      
      {/* Application Details Modal */}
      <ApplicationDetailsModal
        visible={showApplicationDetails}
        onClose={() => {
          setShowApplicationDetails(false);
          setSelectedApplicationId(null);
        }}
        applicationId={selectedApplicationId}
        onStatusUpdate={handleStatusUpdated}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background.primary,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: COLORS.text.secondary,
  },
  welcomeCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 12,
    marginVertical: 12,
  },
  welcomeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.background.primary,
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 12,
    color: COLORS.background.primary,
    opacity: 0.9,
    marginBottom: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: COLORS.background.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    flex: 1,
  },
  primaryButtonText: {
    color: COLORS.primary,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 12,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.background.primary,
    flex: 1,
  },
  secondaryButtonText: {
    color: COLORS.background.primary,
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 16,
    paddingHorizontal: 2,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.background.primary,
    borderRadius: 6,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    minHeight: 55,
  },
  statNumber: {
    fontSize: 14,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: 2,
  },
  statLabel: {
    fontSize: 9,
    color: COLORS.text.secondary,
    marginTop: 1,
    textAlign: 'center',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text.primary,
  },
  viewAllText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  errorContainer: {
    backgroundColor: COLORS.background.primary,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F44336',
  },
  errorText: {
    color: '#F44336',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryButton: {
    backgroundColor: '#F44336',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.background.primary,
    fontWeight: '600',
  },
  emptyContainer: {
    backgroundColor: COLORS.background.primary,
    borderRadius: 12,
    padding: 40,
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    marginTop: 16,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.text.secondary,
    textAlign: 'center',
  },
  applicationCard: {
    backgroundColor: COLORS.background.primary,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  applicationHeader: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: COLORS.background.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  applicationInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  applicantName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORS.text.primary,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: COLORS.background.primary,
    fontSize: 10,
    fontWeight: '600',
  },
  applicantTitle: {
    fontSize: 14,
    color: COLORS.text.secondary,
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: COLORS.text.secondary,
    marginLeft: 4,
  },
  appliedForRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  appliedForText: {
    fontSize: 12,
    color: COLORS.text.secondary,
    marginLeft: 4,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 12,
    color: COLORS.text.secondary,
    marginLeft: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProfileButton: {
    backgroundColor: COLORS.text.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flex: 1,
    justifyContent: 'center',
  },
  viewProfileText: {
    color: COLORS.background.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  messageButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
    justifyContent: 'center',
  },
  messageText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default EmployerHome;
