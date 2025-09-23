import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    RefreshControl,
    SafeAreaView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { Colors } from '../../assets/Colors';
import { getEmployerApplications } from '../../src/services/api/employerApplicationApi';
import {
    createJob,
    deleteJob,
    duplicateJob,
    getEmployerJobs,
    updateJob
} from '../../src/services/api/employerJobApi';
import { moderateScale, scale, verticalScale } from '../../src/utils/scaling';

// Import Components
import EmployerApplicationsModal from '../../src/components/employer/EmployerApplicationsModal';
import JobDetailsModal from '../../src/components/employer/JobDetailsModal';
import JobEditForm from '../../src/components/employer/JobEditForm';
import JobPostForm from '../../src/components/employer/JobPostForm';

// Additional Components
const JobCard = require('../../src/components/employer/JobCard').default;
const StatsCard = require('../../src/components/employer/StatsCard').default;
const JobActionsModal = require('../../src/components/employer/JobActionsModal').default;
const PostJobButton = require('../../src/components/employer/PostJobButton').default;

const EmployerJobs = () => {
  // State management
  const [showJobActions, setShowJobActions] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [applicationCounts, setApplicationCounts] = useState({});
  const [stats, setStats] = useState([
    { label: 'Active Jobs', value: 0, color: '#4CAF50' },
    { label: 'Total Applications', value: 0, color: Colors.PRIMARY },
    { label: 'Draft Jobs', value: 0, color: '#FF9800' }
  ]);

  // Modal states
  const [showJobPostForm, setShowJobPostForm] = useState(false);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [showJobEditForm, setShowJobEditForm] = useState(false);
  const [showApplications, setShowApplications] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load jobs on component mount
  useEffect(() => {
    loadJobs();
  }, []);

  // Load application counts for all jobs
  const loadApplicationCounts = async (jobsList) => {
    try {
      const counts = {};

      // Fetch application counts for each job
      await Promise.all(
        jobsList.map(async (job) => {
          try {
            const response = await getEmployerApplications({
              job_id: job.id,
              page: 1,
              limit: 1, // We only need the count, not the actual data
              status: 'applied'
            });
            counts[job.id] = response.pagination?.total || 0;
          } catch (error) {
            counts[job.id] = 0; // Default to 0 if error
          }
        })
      );

      setApplicationCounts(counts);
    } catch (error) {
      // If there's an error, set all counts to 0
      const counts = {};
      jobsList.forEach(job => {
        counts[job.id] = 0;
      });
      setApplicationCounts(counts);
    }
  };

  // Load jobs from API
  const loadJobs = async () => {
    try {
      setLoading(true);
      const response = await getEmployerJobs(1, 50); // Load first 50 jobs

      if (response && response.data) {
        setJobs(response.data);

        // Load application counts for all jobs
        loadApplicationCounts(response.data);

        // Update stats - using new API format
        const activeJobs = response.data.filter(job =>
          job.published_at && (!job.expires_at || new Date(job.expires_at) > new Date())
        ).length;
        const totalApplications = response.data.reduce((sum, job) => sum + (job.application_count || 0), 0);
        const draftJobs = response.data.filter(job =>
          !job.published_at || (job.expires_at && new Date(job.expires_at) <= new Date())
        ).length;

        setStats([
          { label: 'Active Jobs', value: activeJobs, color: '#4CAF50' },
          { label: 'Total Applications', value: totalApplications, color: Colors.PRIMARY },
          { label: 'Draft Jobs', value: draftJobs, color: '#FF9800' }
        ]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load jobs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Handle refresh
  const handleRefresh = async () => {
    setRefreshing(true);
    await loadJobs();
    setRefreshing(false);
  };

  // Handle stat card press
  const handleStatPress = (statLabel) => {
    if (statLabel === 'Total Applications') {
      // Show all applications modal without filtering by specific job
      setSelectedJob(null); // No specific job selected - show all applications
      setShowApplications(true);
    }
  };

  // Handle job actions
  const handleJobAction = async (jobId, action) => {
    const job = jobs.find(j => j.id === jobId);

    switch (action) {
      case 'view':
        try {
          setLoading(true);
          // Fetch full job details for viewing
          const { getJobById } = await import('../../src/services/api/employerJobApi');
          const jobDetails = await getJobById(jobId);

          // Extract the job data from the API response
          const jobData = jobDetails.data || jobDetails;
          setSelectedJob(jobData);
          setShowJobDetails(true);
        } catch (error) {
          Alert.alert('Error', 'Failed to load job details. Please try again.');
        } finally {
          setLoading(false);
        }
        break;
      case 'edit':
        try {
          setLoading(true);
          // Fetch full job details for editing
          const { getJobById } = await import('../../src/services/api/employerJobApi');
          const jobDetails = await getJobById(jobId);

          // Extract the job data from the API response
          const jobData = jobDetails.data || jobDetails;
          setSelectedJob(jobData);
          setShowJobEditForm(true);
        } catch (error) {
          Alert.alert('Error', 'Failed to load job details for editing. Please try again.');
        } finally {
          setLoading(false);
        }
        break;
      case 'applications':
        setSelectedJob(job);
        setShowApplications(true);
        break;
      case 'delete':
        handleDeleteJob(jobId);
        break;
      case 'duplicate':
        handleDuplicateJob(jobId);
        break;
      default:
        // Handle other actions
    }

    setShowJobActions(null);
  };

  // Handle create job
  const handleCreateJob = async (jobData) => {
    try {
      setSubmitting(true);
      const response = await createJob(jobData);

      if (response) {
        Alert.alert('Success', 'Job posted successfully!');
        setShowJobPostForm(false);
        await loadJobs(); // Refresh the job list
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to create job post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle edit job
  const handleEditJob = async (jobId, jobData) => {
    try {
      setSubmitting(true);
      const response = await updateJob(jobId, jobData);

      if (response) {
        Alert.alert('Success', 'Job updated successfully!');
        setShowJobEditForm(false);
        setSelectedJob(null);
        await loadJobs(); // Refresh the job list
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to update job post. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle delete job
  const handleDeleteJob = (jobId) => {
    Alert.alert(
      'Delete Job',
      'Are you sure you want to delete this job post? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteJob(jobId);
              Alert.alert('Success', 'Job deleted successfully!');
              await loadJobs(); // Refresh the job list
            } catch (error) {
              Alert.alert('Error', error.message || 'Failed to delete job. Please try again.');
            }
          }
        }
      ]
    );
  };

  // Handle duplicate job
  const handleDuplicateJob = async (jobId) => {
    try {
      const response = await duplicateJob(jobId);

      if (response) {
        Alert.alert('Success', 'Job duplicated successfully!');
        await loadJobs(); // Refresh the job list
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to duplicate job. Please try again.');
    }
  };

  // Format salary for display
  const formatSalary = (job) => {
    if (job.salary_min && job.salary_max) {
      const currency = job.currency_code_fk === 'INR' ? '₹' : '$';
      return `${currency}${job.salary_min?.toLocaleString()} - ${currency}${job.salary_max?.toLocaleString()}`;
    }

    // Handle salary object
    if (job.salary && typeof job.salary === 'object') {
      const { min, max, currency = 'INR' } = job.salary;
      if (min && max) {
        const currencySymbol = currency === 'INR' ? '₹' : '$';
        return `${currencySymbol}${min?.toLocaleString()} - ${currencySymbol}${max?.toLocaleString()}`;
      }
      if (min) {
        const currencySymbol = currency === 'INR' ? '₹' : '$';
        return `${currencySymbol}${min?.toLocaleString()}+`;
      }
    }

    return 'Not specified';
  };

  // Format date for display
  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    try {
      return new Date(dateString).toLocaleDateString();
    } catch {
      return dateString;
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.PRIMARY} />
        <Text style={styles.loadingText}>Loading jobs...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Job Posts</Text>
        <View style={styles.headerIcon}>
          <Ionicons name="briefcase" size={24} color={Colors.PRIMARY} />
        </View>
      </View>

      <FlatList
        data={jobs}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={[Colors.PRIMARY]}
          />
        }
        ListHeaderComponent={() => (
          <>
            {/* Post New Job Button */}
            <PostJobButton onPress={() => setShowJobPostForm(true)} />

            {/* Stats Cards */}
            <StatsCard stats={stats} onStatPress={handleStatPress} />
          </>
        )}
        renderItem={({ item: job }) => (
          <JobCard
            job={job}
            applicationCount={applicationCounts[job.id] || 0}
            onPress={handleJobAction}
            onMenuPress={setShowJobActions}
            formatSalary={formatSalary}
            formatDate={formatDate}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="briefcase-outline" size={64} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>No Jobs Posted Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start by posting your first job to attract candidates
            </Text>
          </View>
        )}
        contentContainerStyle={styles.listContainer}
      />

      {/* Job Actions Modal */}
      <JobActionsModal
        visible={showJobActions !== null}
        onClose={() => setShowJobActions(null)}
        onAction={(action) => {
          const jobId = showJobActions;
          setShowJobActions(null);
          handleJobAction(jobId, action);
        }}
      />

      {/* Job Post Form Modal */}
      <JobPostForm
        visible={showJobPostForm}
        onClose={() => setShowJobPostForm(false)}
        onSubmit={handleCreateJob}
        loading={submitting}
      />

      {/* Job Details Modal */}
      <JobDetailsModal
        visible={showJobDetails}
        onClose={() => {
          setShowJobDetails(false);
          setSelectedJob(null);
        }}
        job={selectedJob}
        onEdit={(job) => {
          setShowJobDetails(false);
          setSelectedJob(job);
          setShowJobEditForm(true);
        }}
        onDelete={(jobId) => {
          setShowJobDetails(false);
          setSelectedJob(null);
          handleDeleteJob(jobId);
        }}
      />

      {/* Job Edit Form Modal */}
      <JobEditForm
        visible={showJobEditForm}
        onClose={() => {
          setShowJobEditForm(false);
          setSelectedJob(null);
        }}
        job={selectedJob}
        onSubmit={handleEditJob}
        loading={submitting}
      />

      {/* Job Applications Modal */}
      <EmployerApplicationsModal
        visible={showApplications}
        onClose={() => {
          setShowApplications(false);
          setSelectedJob(null);
        }}
        job={selectedJob}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontSize: moderateScale(16),
    color: '#6B7280',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(20),
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  headerTitle: {
    fontSize: moderateScale(28),
    fontWeight: '700',
    color: '#111827',
  },
  headerIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(12),
    backgroundColor: `${Colors.PRIMARY}15`,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    paddingBottom: verticalScale(20),
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: verticalScale(60),
    paddingHorizontal: scale(40),
  },
  emptyTitle: {
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#374151',
    marginTop: verticalScale(16),
    marginBottom: verticalScale(8),
  },
  emptySubtitle: {
    fontSize: moderateScale(14),
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: moderateScale(20),
  },
  postJobButton: {
    backgroundColor: Colors.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    margin: 16,
    paddingVertical: 14,
    borderRadius: 8,
  },
  postJobText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 16,
    marginHorizontal: 4,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  jobCard: {
    backgroundColor: '#fff',
    marginHorizontal: scale(16),
    marginBottom: verticalScale(8),
    borderRadius: scale(12),
    padding: scale(14),
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  jobTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: scale(8),
  },
  jobTitle: {
    fontSize: moderateScale(16),
    fontWeight: '600',
    color: '#333',
    marginLeft: scale(8),
    flex: 1,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(8),
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(12),
    gap: scale(4),
  },
  statusText: {
    color: '#fff',
    fontSize: moderateScale(10),
    fontWeight: '600',
  },
  moreButton: {
    padding: 4,
  },
  jobDetails: {
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  jobType: {
    alignSelf: 'flex-start',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginBottom: 8,
  },
  jobTypeText: {
    fontSize: 12,
    color: '#666',
  },
  jobDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
    paddingTop: 12,
    marginBottom: 12,
  },
  viewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  viewApplicationsButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  viewApplicationsText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionModal: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 8,
    minWidth: 200,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  modalAction: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
  },
  modalActionText: {
    fontSize: 16,
    color: '#333',
    marginLeft: 12,
  },
  deleteAction: {
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  // New compact design styles
  detailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginVertical: verticalScale(8),
    gap: scale(8),
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(4),
    borderRadius: scale(6),
    minWidth: '45%',
    gap: scale(4),
  },
  jobDescription: {
    fontSize: moderateScale(13),
    color: '#666',
    lineHeight: moderateScale(18),
    marginBottom: verticalScale(10),
  },
  jobFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(8),
    paddingTop: verticalScale(8),
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  employmentTypeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e3f2fd',
    paddingHorizontal: scale(8),
    paddingVertical: verticalScale(3),
    borderRadius: scale(12),
    gap: scale(4),
  },
  employmentTypeText: {
    fontSize: moderateScale(11),
    color: '#1976d2',
    fontWeight: '500',
  },
  postedDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },
  postedDateText: {
    fontSize: moderateScale(11),
    color: '#999',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: verticalScale(6),
    gap: scale(12),
  },
  actionIndicator: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(12),
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default EmployerJobs;
