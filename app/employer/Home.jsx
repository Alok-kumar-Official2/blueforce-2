import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../assets/Colors';

const { width } = Dimensions.get('window');

const EmployerHome = () => {
  // Mock data for applications
  const applications = [
    {
      id: 1,
      name: 'Sarah Johnson',
      title: 'Senior Frontend Developer',
      location: 'San Francisco, CA',
      experience: '5+ years',
      appliedFor: 'Senior Software Engineer',
      timeAgo: '2 hours ago',
      rating: 4.8,
      status: 'new',
      skills: ['React', 'TypeScript', 'Next.js'],
      avatar: 'SJ'
    },
    {
      id: 2,
      name: 'Michael Chen',
      title: 'Full Stack Developer',
      location: 'Seattle, WA',
      experience: '3+ years',
      appliedFor: 'Backend Developer',
      timeAgo: '1 day ago',
      rating: 4.6,
      status: 'reviewed',
      skills: ['Node.js', 'Python', 'React'],
      avatar: 'MC'
    },
    {
      id: 3,
      name: 'Emily Rodriguez',
      title: 'UX/UI Designer',
      location: 'Remote',
      experience: '4+ years',
      appliedFor: 'Senior UX Designer',
      timeAgo: '2 days ago',
      rating: 4.9,
      status: 'shortlisted',
      skills: ['Figma', 'Adobe XD', 'User Research'],
      avatar: 'ER'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return '#4CAF50';
      case 'reviewed': return '#FF9800';
      case 'shortlisted': return '#9C27B0';
      default: return '#757575';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'new': return 'new';
      case 'reviewed': return 'reviewed';
      case 'shortlisted': return 'shortlisted';
      default: return status;
    }
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Welcome Card */}
      <View style={styles.welcomeCard}>
        <Text style={styles.welcomeTitle}>Welcome back, Google User!</Text>
        <Text style={styles.welcomeSubtitle}>You have 1 new applications to review</Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.primaryButton}>
            <Text style={styles.primaryButtonText}>Post New Job</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton}>
            <Text style={styles.secondaryButtonText}>View All</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Stats Cards */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={32} color={Colors.PRIMARY} />
          <Text style={styles.statNumber}>3</Text>
          <Text style={styles.statLabel}>New Applications</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="briefcase" size={32} color="#4CAF50" />
          <Text style={styles.statNumber}>5</Text>
          <Text style={styles.statLabel}>Active Jobs</Text>
        </View>
      </View>

      {/* Recent Applications */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Applications</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllText}>View All</Text>
        </TouchableOpacity>
      </View>

      {/* Applications List */}
      {applications.map((application) => (
        <View key={application.id} style={styles.applicationCard}>
          <View style={styles.applicationHeader}>
            <View style={styles.avatarContainer}>
              <Text style={styles.avatarText}>{application.avatar}</Text>
            </View>
            <View style={styles.applicationInfo}>
              <View style={styles.nameRow}>
                <Text style={styles.applicantName}>{application.name}</Text>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(application.status) }]}>
                  <Text style={styles.statusText}>{getStatusText(application.status)}</Text>
                </View>
              </View>
              <Text style={styles.applicantTitle}>{application.title}</Text>
              <View style={styles.locationRow}>
                <Ionicons name="location-outline" size={14} color="#666" />
                <Text style={styles.locationText}>{application.location}</Text>
                <Text style={styles.experienceText}>• {application.experience}</Text>
              </View>
              <View style={styles.appliedForRow}>
                <Ionicons name="briefcase-outline" size={14} color="#666" />
                <Text style={styles.appliedForText}>Applied for: {application.appliedFor}</Text>
              </View>
              <View style={styles.timeRow}>
                <Ionicons name="time-outline" size={14} color="#666" />
                <Text style={styles.timeText}>{application.timeAgo}</Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{application.rating}</Text>
                </View>
              </View>
            </View>
          </View>

          {/* Skills */}
          <View style={styles.skillsContainer}>
            {application.skills.map((skill, index) => (
              <View key={index} style={styles.skillTag}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity style={styles.viewProfileButton}>
              <Ionicons name="eye" size={16} color="#fff" />
              <Text style={styles.viewProfileText}>View Profile</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.messageButton}>
              <Text style={styles.messageText}>Message</Text>
            </TouchableOpacity>
          </View>
        </View>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 16,
  },
  welcomeCard: {
    backgroundColor: Colors.PRIMARY,
    borderRadius: 12,
    padding: 20,
    marginVertical: 16,
  },
  welcomeTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.9,
    marginBottom: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    flex: 1,
  },
  primaryButtonText: {
    color: Colors.PRIMARY,
    fontWeight: '600',
    textAlign: 'center',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fff',
    flex: 1,
  },
  secondaryButtonText: {
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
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
    color: '#333',
    marginTop: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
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
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: Colors.PRIMARY,
    fontWeight: '600',
  },
  applicationCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  applicationHeader: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: '#fff',
    fontSize: 18,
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
    color: '#333',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  statusText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '600',
  },
  applicantTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  locationText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  experienceText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  appliedForRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  appliedForText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timeText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 4,
    flex: 1,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 2,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  skillTag: {
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  skillText: {
    fontSize: 10,
    color: '#666',
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  viewProfileButton: {
    backgroundColor: Colors.PRIMARY,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
  },
  viewProfileText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  messageButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#ddd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageText: {
    color: '#666',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default EmployerHome;
