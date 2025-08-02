import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { Colors } from '../../assets/Colors';
import JobEditForm from '../../src/components/employer/JobEditForm';
import JobPostForm from '../../src/components/employer/JobPostForm';
import JobDetailsModal from '../../src/components/job/JobDetailsModal';
import {
    createJob,
    deleteJob,
    duplicateJob,
    getEmployerJobs,
    updateJob
} from '../../src/services/api/employerJobApi';

const { width } = Dimensions.get('window');

const EmployerJobs = () => {
  // State management
  const [showJobActions, setShowJobActions] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState([
    { label: 'Active Jobs', value: 0, color: '#4CAF50' },
    { label: 'Total Applications', value: 0, color: Colors.PRIMARY },
    { label: 'Draft Jobs', value: 0, color: '#FF9800' }
  ]);

  // Modal states
  const [showJobPostForm, setShowJobPostForm] = useState(false);
  const [showJobDetails, setShowJobDetails] = useState(false);
  const [showJobEditForm, setShowJobEditForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Load jobs on component mount
  useEffect(() => {
    loadJobs();
  }, []);

  // Load jobs from API
  const loadJobs = async () => {
    try {
      setLoading(true);
      const response = await getEmployerJobs(1, 50); // Load first 50 jobs

      if (response && response.data) {
        setJobs(response.data);

        // Update stats
        const activeJobs = response.data.filter(job => job.status === 'Active').length;
        const totalApplications = response.data.reduce((sum, job) => sum + (job.applications || 0), 0);
        const draftJobs = response.data.filter(job => job.status === 'Draft').length;

        setStats([
          { label: 'Active Jobs', value: activeJobs, color: '#4CAF50' },
          { label: 'Total Applications', value: totalApplications, color: Colors.PRIMARY },
          { label: 'Draft Jobs', value: draftJobs, color: '#FF9800' }
        ]);
      }
    } catch (error) {
      console.error('Error loading jobs:', error);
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

  // Handle job actions
  const handleJobAction = (jobId, action) => {
    const job = jobs.find(j => j.id === jobId);

    switch (action) {
      case 'view':
        setSelectedJob(job);
        setShowJobDetails(true);
        break;
      case 'edit':
        setSelectedJob(job);
        setShowJobEditForm(true);
        break;
      case 'delete':
        handleDeleteJob(jobId);
        break;
      case 'duplicate':
        handleDuplicateJob(jobId);
        break;
      default:
        console.log(`${action} job ${jobId}`);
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
      console.error('Error creating job:', error);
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
      console.error('Error updating job:', error);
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
              console.error('Error deleting job:', error);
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
      console.error('Error duplicating job:', error);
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
    <ScrollView
      style={styles.container}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          colors={[Colors.PRIMARY]}
        />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Job Posts</Text>
      </View>

      {/* Post New Job Button */}
      <TouchableOpacity
        style={styles.postJobButton}
        onPress={() => setShowJobPostForm(true)}
      >
        <Ionicons name="add" size={20} color="#fff" />
        <Text style={styles.postJobText}>Post New Job</Text>
      </TouchableOpacity>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        {stats.map((stat, index) => (
          <View key={index} style={styles.statCard}>
            <Text style={[styles.statNumber, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      {/* Jobs List */}
      {jobs.map((job) => (
        <View key={job.id} style={styles.jobCard}>
          <View style={styles.jobHeader}>
            <View style={styles.jobInfo}>
              <Text style={styles.jobTitle}>{job.title}</Text>
              <View style={[styles.statusBadge, { backgroundColor: job.status === 'Active' ? '#4CAF50' : '#FF9800' }]}>
                <Text style={styles.statusText}>{job.status}</Text>
              </View>
            </View>
            <TouchableOpacity 
              style={styles.moreButton}
              onPress={() => setShowJobActions(job.id)}
            >
              <Ionicons name="ellipsis-vertical" size={20} color="#666" />
            </TouchableOpacity>
          </View>

          <View style={styles.jobDetails}>
            <View style={styles.detailRow}>
              <Ionicons name="location-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{job.work_mode || 'Not specified'}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{formatSalary(job)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="people-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{job.applications || 0} applications</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.detailText}>Posted {formatDate(job.created_at)}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="briefcase-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{job.no_of_openings || 1} openings</Text>
            </View>
          </View>

          <View style={styles.jobType}>
            <Text style={styles.jobTypeText}>{job.employment_type_code_fk || job.type || 'Full-time'}</Text>
          </View>

          <Text style={styles.jobDescription} numberOfLines={2}>
            {job.description}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => handleJobAction(job.id, 'view')}
            >
              <Ionicons name="eye-outline" size={16} color="#666" />
              <Text style={styles.actionButtonText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => handleJobAction(job.id, 'edit')}
            >
              <Ionicons name="create-outline" size={16} color="#666" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteButton}
              onPress={() => handleJobAction(job.id, 'delete')}
            >
              <Ionicons name="trash-outline" size={16} color="#F44336" />
              <Text style={[styles.actionButtonText, { color: '#F44336' }]}>Delete</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.viewApplicationsButton}>
            <Text style={styles.viewApplicationsText}>View Applications ({job.applications || 0})</Text>
          </TouchableOpacity>
        </View>
      ))}

      {/* Job Actions Modal */}
      <Modal
        visible={showJobActions !== null}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowJobActions(null)}
      >
        <TouchableOpacity 
          style={styles.modalOverlay}
          onPress={() => setShowJobActions(null)}
        >
          <View style={styles.actionModal}>
            <TouchableOpacity 
              style={styles.modalAction}
              onPress={() => handleJobAction(showJobActions, 'view')}
            >
              <Ionicons name="eye-outline" size={20} color="#666" />
              <Text style={styles.modalActionText}>View Job</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.modalAction}
              onPress={() => handleJobAction(showJobActions, 'edit')}
            >
              <Ionicons name="create-outline" size={20} color="#666" />
              <Text style={styles.modalActionText}>Edit Job</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.modalAction}
              onPress={() => handleJobAction(showJobActions, 'applications')}
            >
              <Ionicons name="people-outline" size={20} color="#666" />
              <Text style={styles.modalActionText}>View Applications</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.modalAction}
              onPress={() => handleJobAction(showJobActions, 'duplicate')}
            >
              <Ionicons name="copy-outline" size={20} color="#666" />
              <Text style={styles.modalActionText}>Duplicate Job</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.modalAction, styles.deleteAction]}
              onPress={() => handleJobAction(showJobActions, 'delete')}
            >
              <Ionicons name="trash-outline" size={20} color="#F44336" />
              <Text style={[styles.modalActionText, { color: '#F44336' }]}>Delete Job</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>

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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#666',
  },
  header: {
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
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
    marginHorizontal: 16,
    marginBottom: 12,
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  jobInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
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
});

export default EmployerJobs;
