import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Dimensions,
    FlatList, // Add this
    Platform, // Add this
    SafeAreaView, // Add this
    StatusBar, // Add this
    StyleSheet,
    Text, // Add this
    TouchableOpacity,
    View
} from 'react-native';
import Toast from 'react-native-toast-message';
import { COLORS } from '../../constant/colors';
import JobCard from '../../src/components/job/JobCard';
import JobDetailsModal from '../../src/components/job/JobDetailsModal';
import { useProfile } from '../../src/hooks/useProfile';
import { getAllJobs, getJobById } from '../../src/services/job/JobService';
import { eventEmitter, JOB_EVENTS } from '../../src/utils/eventEmitter';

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

  // Use applied jobs hook
  const {
    appliedJobs,
    refreshAppliedJobs,
    withdrawJobApplication,
    isJobApplied,
    loading: appliedJobsLoading,
    loadMoreAppliedJobs,
    hasMore: hasMoreApplied
  } = useAppliedJobs();

  const loadJobs = async (reset = false) => {
    if (loading || (!hasMore && !reset)) return;

    try {
      if (reset) {
        setPage(1);
        setJobs([]);
        setHasMore(true);
        // Don't show initial loading for faster perceived performance
        setInitialLoading(false);
      }

      setLoading(true);
      const nextPage = reset ? 1 : page;

      const data = await getAllJobs(nextPage);

      if (!data || data.length === 0) {
        setHasMore(false);
        if (reset) {
          setJobs([]);
        }
      } else {
        // Only update page if we successfully got data
        if (reset) {
          setJobs(data);
          setPage(2); // Next page will be 2
        } else {
          setJobs((prev) => [...prev, ...data]);
          setPage((prev) => prev + 1);
        }

        // If we got less than 10 jobs, assume no more pages
        if (data.length < 10) {
          setHasMore(false);
        }
      }
    } catch (error) {
      // Don't increment page on error
      if (reset) {
        setJobs([]);
        setHasMore(false);
      }

      Toast.show({
        type: 'error',
        text1: 'Failed to load jobs',
        text2: error.message || 'Please try again',
      });
    } finally {
      setLoading(false);
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    loadJobs(true);
  }, []);

  // Refresh applied jobs when Home tab is focused
  useFocusEffect(
    useCallback(() => {
      refreshAppliedJobs();
    }, [refreshAppliedJobs])
  );

  // Listen for job application events
  useEffect(() => {
    const handleApplicationEvent = () => {
      // Wait a bit for the API to process, then force refresh
      setTimeout(() => {
        refreshAppliedJobs();
      }, 1500);
    };

    const handleStatusUpdate = (data) => {
      // Force refresh to update UI immediately with a delay to avoid render conflicts
      setTimeout(() => {
        refreshAppliedJobs();
      }, 100);
    };

    const unsubscribeApplication = eventEmitter.on(JOB_EVENTS.APPLICATION_SUBMITTED, handleApplicationEvent);
    const unsubscribeStatus = eventEmitter.on(JOB_EVENTS.STATUS_UPDATED, handleStatusUpdate);
    
    return () => {
      unsubscribeApplication();
      unsubscribeStatus();
    };
  }, [refreshAppliedJobs]);



  const handleEndReached = () => {
    if (!loading && hasMore) loadJobs(false);
  };

  const handleRefresh = async () => {
    await loadJobs(true);
  };

  const handleUpdateProfile = () => {
    router.push('/Profile?openEditModal=true');
  };

  const handleJobPress = async (job) => {
    try {
      // Show loading state
      setLoading(true);
      
      // Fetch detailed job information using job ID
      const detailedJob = await getJobById(job.id);
      
      setSelectedJob(detailedJob);
      setShowJobDetails(true);
    } catch (error) {
      console.error('Error fetching job details:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Failed to load job details',
      });
    } finally {
      setLoading(false);
    }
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

      // Force refresh applied jobs to ensure immediate update
      setTimeout(() => {
        refreshAppliedJobs();
      }, 500);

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
    // Immediately refresh to get latest status updates
    refreshAppliedJobs();
  };

  const handleApplicationPress = (application) => {
    setSelectedApplication(application);
    setShowApplicationDetails(true);
  };

  const handleApplicationWithdraw = async (applicationId) => {
    try {
      // Use the global context's withdraw function
      await withdrawJobApplication(applicationId);

    } catch (error) {
      // Show error toast
      Toast.show({
        type: 'error',
        text1: 'Withdrawal Failed',
        text2: error.message || 'Failed to withdraw application. Please try again.'
      });

      // Fallback to manual refresh if withdraw fails
      refreshAppliedJobs();
    }
  };

  const handleCloseJobDetails = () => {
    setShowJobDetails(false);
    setSelectedJob(null);
    // Refresh applied jobs when closing job details in case user applied
    setTimeout(() => {
      refreshAppliedJobs();
    }, 300);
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
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background.secondary} />
      {initialLoading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: width * 0.1 }} />
      ) : (
        <FlatList
          data={jobs}
          keyExtractor={(item, index) => `${item.id}-${index}`}
          renderItem={({ item }) => (
            <JobCard
              job={item}
              onJobPress={handleJobPress}
            />
          )}
          onEndReached={handleEndReached}
          onEndReachedThreshold={0.4}
          refreshing={loading}
          onRefresh={handleRefresh}
          ListHeaderComponent={renderHeader}
          ListFooterComponent={() =>
            loading && hasMore ? (
              <ActivityIndicator size="small" color={COLORS.primary} style={{ marginVertical: width * 0.04 }} />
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
        profileData={profileData}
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
        key={`applied-jobs-${appliedJobs.length}`}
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
        onWithdraw={handleApplicationWithdraw}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background.secondary,
    paddingTop: Platform.OS === 'android' ? 0 : 0,
  },
  contentContainer: {
    paddingHorizontal: width * 0.035,
    paddingBottom: width * 0.02,
    paddingTop: 0,
    flexGrow: 1,
  },
  welcomeBox: {
    backgroundColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: width * 0.05,
    paddingVertical: width * 0.04,
    marginBottom: width * 0.04,
    marginTop: width * 0.03, // Add space from header
  },
  welcomeTitle: {
    color: COLORS.text.inverse,
    fontSize: width * 0.045,
    fontWeight: '600',
  },
  welcomeSubtitle: {
    color: COLORS.text.inverse,
    fontSize: width * 0.035,
    marginTop: 4,
    marginBottom: 12,
  },
  updateProfileBtn: {
    backgroundColor: COLORS.background.card,
    paddingVertical: width * 0.025,
    borderRadius: 14,
    marginBottom: width * 0.02,
  },
  updateProfileBtnText: {
    color: COLORS.primary,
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
    backgroundColor: COLORS.background.card,
    borderRadius: 14,
    paddingHorizontal: width * 0.04,
    paddingVertical: width * 0.03,
    borderWidth: 1,
    borderColor: COLORS.borders.light,
    marginHorizontal: width * 0.01,
  },
  statLabel: {
    fontSize: width * 0.032,
    color: COLORS.text.secondary,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  appliedJobsValue: {
    color: COLORS.primary,
    fontWeight: 'bold',
    fontSize: width * 0.055,
    marginRight: 4,
  },
  profileViewsValue: {
    color: COLORS.accent.success,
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
    color: COLORS.text.primary,
  },
  viewAllText: {
    color: COLORS.primary,
    fontWeight: '500',
    fontSize: width * 0.035,
  },
  emptyText: {
    color: COLORS.text.secondary,
    textAlign: 'center',
    marginTop: width * 0.1,
  },
});
