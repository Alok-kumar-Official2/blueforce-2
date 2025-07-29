import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../assets/Colors';

const { width } = Dimensions.get('window');

const EmployerJobs = () => {
  const [showJobActions, setShowJobActions] = useState(null);

  // Mock data for jobs
  const jobs = [
    {
      id: 1,
      title: 'Senior Software Engineer',
      location: 'San Francisco, CA',
      salary: '$120k - $150k',
      applications: 24,
      postedDate: '15/01/2024',
      status: 'Active',
      type: 'Full-time',
      description: 'Looking for an experienced software engineer to join our team...'
    },
    {
      id: 2,
      title: 'UX Designer',
      location: 'Remote',
      salary: '$80k - $100k',
      applications: 12,
      postedDate: '10/01/2024',
      status: 'Active',
      type: 'Full-time',
      description: 'We are seeking a talented UX Designer to create amazing user experiences...'
    }
  ];

  const stats = [
    { label: 'Active Jobs', value: 2, color: '#4CAF50' },
    { label: 'Total Applications', value: 44, color: Colors.PRIMARY },
    { label: 'Draft Jobs', value: 1, color: '#FF9800' }
  ];

  const handleJobAction = (jobId, action) => {
    console.log(`${action} job ${jobId}`);
    setShowJobActions(null);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Job Posts</Text>
      </View>

      {/* Post New Job Button */}
      <TouchableOpacity style={styles.postJobButton}>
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
              <Text style={styles.detailText}>{job.location}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="cash-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{job.salary}</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="people-outline" size={16} color="#666" />
              <Text style={styles.detailText}>{job.applications} applications</Text>
            </View>
            <View style={styles.detailRow}>
              <Ionicons name="time-outline" size={16} color="#666" />
              <Text style={styles.detailText}>Posted {job.postedDate}</Text>
            </View>
          </View>

          <View style={styles.jobType}>
            <Text style={styles.jobTypeText}>{job.type}</Text>
          </View>

          <Text style={styles.jobDescription} numberOfLines={2}>
            {job.description}
          </Text>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.viewButton}>
              <Ionicons name="eye-outline" size={16} color="#666" />
              <Text style={styles.actionButtonText}>View</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.editButton}>
              <Ionicons name="create-outline" size={16} color="#666" />
              <Text style={styles.actionButtonText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton}>
              <Ionicons name="trash-outline" size={16} color="#F44336" />
              <Text style={[styles.actionButtonText, { color: '#F44336' }]}>Delete</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.viewApplicationsButton}>
            <Text style={styles.viewApplicationsText}>View Applications ({job.applications})</Text>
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
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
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
