import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  FlatList, // Add this
  Platform, // Add this
  SafeAreaView, // Add this
  StatusBar, // Add this
  StyleSheet // Add this
  ,






























  Text, // Add this
  TouchableOpacity,
  View
} from 'react-native';
import Toast from 'react-native-toast-message';
import JobCard from '../../src/components/job/JobCard';
import JobDetailsModal from '../../src/components/job/JobDetailsModal';
import { useProfile } from '../../src/hooks/useProfile';
import { getAllJobs } from '../../src/services/job/JobService';

// Add these imports at the top of app/(tabs)/Home.jsx
import AppliedJobsModal from '../../src/components/jobs/AppliedJobsModal';
import JobApplicationDetailsModal from '../../src/components/jobs/JobApplicationDetailsModal';
import JobApplicationModal from '../../src/components/jobs/JobApplicationModal';
import { useAppliedJobs } from '../../src/hooks/useAppliedJobs';

const { width, height } = Dimensions.get('window');

export default function HomeScreen() {
  const [jobs, setJobs] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [showJobDetails, setShowJobDetails] = useState(false);

  // Applied jobs state
  const [showAppliedJobs, setShowAppliedJobs] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [showApplicationDetails, setShowApplicationDetails] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [jobToApply, setJobToApply] = useState(null);

  const { profileData } = useProfile();
  const router = useRouter();


const {
  appliedJobs,
  loading: appliedJobsLoading,
  submitJobApplication,
  refreshAppliedJobs,
  loadMoreAppliedJobs,
  isJobApplied,
  hasMore: hasMoreApplied
} = useAppliedJobs();

  const loadJobs = async (reset = false) => {
    if (loading || (!hasMore && !reset)) return;

    try {
      if (reset) {
        setPage(1);
        setJobs([]);
        setHasMore(true);
        setInitialLoading(true);
      }

      setLoading(true);
      const nextPage = reset ? 1 : page;
      const data = await getAllJobs(nextPage);

      if (data.length === 0) {
        setHasMore(false);
      } else {
        setJobs((prev) => (reset ? data : [...prev, ...data]));
        setPage((prev) => prev + 1);
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Failed to load jobs',
        text2: error.message,
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    loadJobs(true);
  }, []);

  const handleEndReached = () => {
    if (!loading && hasMore) loadJobs(false);
  };

  const handleRefresh = async () => {
    await loadJobs(true);
  };

  const handleUpdateProfile = () => {
    router.push('/Profile?openEditModal=true');
  };

  const handleJobPress = (job) => {
    setSelectedJob(job);
    setShowJobDetails(true);
  };

  // Job application handlers
  const handleApplyPress = (job) => {
    setJobToApply(job);
    setShowApplicationModal(true);
  };

  const handleApplicationSubmit = async (applicationData) => {
    try {
      await submitJobApplication(applicationData);

      // Close the application modal
      setShowApplicationModal(false);
      setJobToApply(null);

      Toast.show({
        type: 'success',
        text1: 'Application Submitted',
        text2: 'Your application has been submitted successfully!'
      });

      // The useAppliedJobs hook automatically refreshes the applied jobs list

    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Application Failed',
        text2: error.message || 'Failed to submit application'
      });
      throw error;
    }
  };

  const handleAppliedJobsPress = () => {
    setShowAppliedJobs(true);
  };

  const handleApplicationPress = (application) => {
    setSelectedApplication(application);
    setShowApplicationDetails(true);
  };

  const handleCloseJobDetails = () => {
    setShowJobDetails(false);
    setSelectedJob(null);
  };



  const renderHeader = () => (
    <>

      {/* Welcome Box */}
      <View style={styles.welcomeBox}>
        <Text style={styles.welcomeTitle}>
          Welcome back, {profileData?.name || 'User'}!
        </Text>
        <Text style={styles.welcomeSubtitle}>
          Ready to find your next opportunity?
        </Text>
        <TouchableOpacity style={styles.updateProfileBtn} onPress={handleUpdateProfile}>
          <Text style={styles.updateProfileBtnText}>
            Update Profile
          </Text>
        </TouchableOpacity>
      </View>
      {/* Stats */}
      <View style={styles.statsRow}>
        <TouchableOpacity style={styles.statBox} onPress={handleAppliedJobsPress}>
          <Text style={styles.statLabel}>Applied Jobs</Text>
          <View style={styles.statValueRow}>
            <Text style={styles.appliedJobsValue}>{appliedJobs.length}</Text>
            <Ionicons name="briefcase" size={18} color="#2563eb" />
          </View>
        </TouchableOpacity>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Profile Views</Text>
          <View style={styles.statValueRow}>
            <Text style={styles.profileViewsValue}>28            </Text>
            <Ionicons name="person" size={18} color="#16a34a" />
          </View>
        </View>
      </View>
      {/* Section Title */}
      <View style={styles.sectionTitleRow}>
        <Text style={styles.sectionTitle}>Recommended for You</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#f8f9fc" />
      {initialLoading ? (
        <ActivityIndicator size="large" color="#2563eb" style={{ marginTop: width * 0.1 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={({ item }) => (
            <JobCard
              job={item}
              onJobPress={handleJobPress}
              onApplyPress={handleApplyPress}
              isApplied={isJobApplied(item.id)}
            />
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          refreshing={loading}
          onRefresh={handleRefresh}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={() =>
            loading && hasMore ? (
              <ActivityIndicator size="small" color="#2563eb" style={{ marginVertical: width * 0.04 }} />
            ) : null
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No jobs found.</Text>
          }
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
      <Toast />

      {/* Job Details Modal */}
      <JobDetailsModal
        visible={showJobDetails}
        job={selectedJob}
        onClose={handleCloseJobDetails}
        onApply={handleApplyPress}
        isApplied={selectedJob ? isJobApplied(selectedJob.id) : false}
        onWithdraw={(job) => {
          Toast.show({
            type: 'info',
            text1: 'Withdraw Feature',
            text2: 'Withdraw functionality coming soon!'
          });
        }}
      />

      {/* Job Application Modals */}
      <JobApplicationModal
        visible={showApplicationModal}
        onClose={() => setShowApplicationModal(false)}
        job={jobToApply}
        onSubmit={handleApplicationSubmit}
        loading={appliedJobsLoading}
      />

      <AppliedJobsModal
        visible={showAppliedJobs}
        onClose={() => setShowAppliedJobs(false)}
        appliedJobs={appliedJobs}
        loading={appliedJobsLoading}
        refreshing={false}
        onRefresh={refreshAppliedJobs}
        onLoadMore={loadMoreAppliedJobs}
        hasMore={hasMoreApplied}
        onJobPress={handleApplicationPress}
      />

      <JobApplicationDetailsModal
        visible={showApplicationDetails}
        onClose={() => setShowApplicationDetails(false)}
        application={selectedApplication}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fc',
    paddingTop: Platform.OS === 'android' ? 0 : 0, // Remove extra top space
  },
  contentContainer: {
    paddingHorizontal: width * 0.035,
    paddingBottom: width * 0.02, // Reduce bottom padding
    paddingTop: 0, // Remove extra top padding
    flexGrow: 1,
  },
  welcomeBox: {
    backgroundColor: '#2563eb',
    borderRadius: 20,
    paddingHorizontal: width * 0.05,
    paddingVertical: width * 0.04,
    marginBottom: width * 0.04,
  },
  welcomeTitle: {
    color: '#fff',
    fontSize: width * 0.045,
    fontWeight: '600',
  },
  welcomeSubtitle: {
    color: '#fff',
    fontSize: width * 0.035,
    marginTop: 4,
    marginBottom: 12,
  },
  updateProfileBtn: {
    backgroundColor: '#fff',
    paddingVertical: width * 0.025,
    borderRadius: 14,
    marginBottom: width * 0.02,
  },
  updateProfileBtnText: {
    color: '#2563eb',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: width * 0.035,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: width * 0.04,
  },
  statBox: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.03,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginHorizontal: width * 0.01,
  },
  statLabel: {
    fontSize: width * 0.032,
    color: '#6b7280',
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  appliedJobsValue: {
    color: '#2563eb',
    fontWeight: 'bold',
    fontSize: width * 0.055,
    marginRight: 4,
  },
  profileViewsValue: {
    color: '#16a34a',
    fontWeight: 'bold',
    fontSize: width * 0.055,
    marginRight: 4,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: width * 0.02,
  },
  sectionTitle: {
    fontSize: width * 0.045,
    fontWeight: '600',
    color: '#1f2937',
  },
  viewAllText: {
    color: '#2563eb',
    fontWeight: '500',
    fontSize: width * 0.035,
  },
  emptyText: {
    color: '#6b7280',
    textAlign: 'center',
    marginTop: width * 0.1,
  },
});
