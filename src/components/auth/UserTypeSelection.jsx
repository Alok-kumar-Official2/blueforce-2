import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import {
  Animated,
  Dimensions,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');

// Responsive scaling functions with better cross-platform support
const scale = (size) => {
  const baseWidth = 375;
  const scaleFactor = width / baseWidth;
  return Math.round(size * scaleFactor);
};

const verticalScale = (size) => {
  const baseHeight = 812;
  const scaleFactor = height / baseHeight;
  // Limit vertical scaling to prevent excessive spacing on tall devices
  const limitedScale = Math.min(scaleFactor, 1.2);
  return Math.round(size * limitedScale);
};

const moderateScale = (size, factor = 0.5) => {
  const scaled = scale(size);
  return Math.round(size + (scaled - size) * factor);
};

const UserTypeSelection = ({ onSelectUserType }) => {
  const insets = useSafeAreaInsets();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const cardAnim1 = useRef(new Animated.Value(0)).current;
  const cardAnim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // Staggered card animations
    setTimeout(() => {
      Animated.timing(cardAnim1, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 400);

    setTimeout(() => {
      Animated.timing(cardAnim2, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    }, 600);
  }, []);

  const handleUserTypeSelect = (userType) => {
    onSelectUserType && onSelectUserType(userType);
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <LinearGradient
        colors={['#F8FAFE', '#FFFFFF', '#F0F7FF']}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Header with logo */}
          <View style={styles.header}>
            <View style={styles.staticLogo}>
              <LinearGradient
                colors={['#4A90E2', '#357ABD', '#2E5B8A']}
                style={styles.logoBackground}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              >
                <Ionicons name="briefcase" size={scale(24)} color="#FFFFFF" />
              </LinearGradient>
            </View>
          </View>

          {/* Main content */}
          <Animated.View
            style={[
              styles.content,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            <Text style={styles.title}>Welcome to BlueForce</Text>
            <Text style={styles.subtitle}>
              Choose your path to discover amazing career opportunities
            </Text>

          {/* User type cards */}
          <View style={styles.cardsContainer}>
            {/* Employee Card */}
            <Animated.View
              style={[
                styles.cardWrapper,
                {
                  opacity: cardAnim1,
                  transform: [
                    {
                      scale: cardAnim1.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                }
              ]}
            >
              <TouchableOpacity
                style={styles.userTypeCard}
                onPress={() => handleUserTypeSelect('employee')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#4A90E2', '#357ABD']}
                  style={styles.cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.cardIcon}>
                    <Ionicons name="person" size={scale(28)} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>I'm Looking for a Job</Text>
                  <Text style={styles.cardSubtitle}>
                    Find your dream career and connect with top employers
                  </Text>
                  <View style={styles.cardFeatures}>
                    <Text style={styles.featureText}>• Browse thousands of jobs</Text>
                    <Text style={styles.featureText}>• Apply with one click</Text>
                    <Text style={styles.featureText}>• Track applications</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Employer Card */}
            <Animated.View
              style={[
                styles.cardWrapper,
                {
                  opacity: cardAnim2,
                  transform: [
                    {
                      scale: cardAnim2.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0.8, 1],
                      }),
                    },
                  ],
                }
              ]}
            >
              <TouchableOpacity
                style={styles.userTypeCard}
                onPress={() => handleUserTypeSelect('employer')}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={['#2E5B8A', '#1E3A5F']}
                  style={styles.cardGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                >
                  <View style={styles.cardIcon}>
                    <Ionicons name="briefcase" size={scale(28)} color="#FFFFFF" />
                  </View>
                  <Text style={styles.cardTitle}>I'm Hiring Talent</Text>
                  <Text style={styles.cardSubtitle}>
                    Post jobs and find the perfect candidates for your team
                  </Text>
                  <View style={styles.cardFeatures}>
                    <Text style={styles.featureText}>• Post unlimited jobs</Text>
                    <Text style={styles.featureText}>• Access talent pool</Text>
                    <Text style={styles.featureText}>• Manage applications</Text>
                  </View>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Footer */}
          <Animated.View
            style={[
              styles.footer,
              { opacity: fadeAnim }
            ]}
          >
            <Text style={styles.footerText}>
              Join thousands of professionals already using BlueForce
            </Text>
          </Animated.View>
        </Animated.View>
        </ScrollView>
      </LinearGradient>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  gradient: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: verticalScale(25),
    minHeight: height,
  },
  header: {
    alignItems: 'center',
    paddingTop: Math.max(verticalScale(20), 20),
    paddingBottom: Math.max(verticalScale(15), 15),
    paddingHorizontal: scale(20),
    minHeight: Math.max(verticalScale(90), 90),
    justifyContent: 'center',
  },
  staticLogo: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoBackground: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#4A90E2',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  content: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(15),
    flex: 1,
    justifyContent: 'center',
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: 'bold',
    color: '#2E5B8A',
    textAlign: 'center',
    marginBottom: verticalScale(10),
    marginTop: verticalScale(15),
  },
  subtitle: {
    fontSize: moderateScale(15),
    color: '#666',
    textAlign: 'center',
    marginBottom: verticalScale(30),
    lineHeight: moderateScale(22),
    paddingHorizontal: scale(10),
  },
  cardsContainer: {
    gap: verticalScale(18),
    marginBottom: verticalScale(20),
  },
  cardWrapper: {
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: scale(4),
    },
    shadowOpacity: 0.12,
    shadowRadius: scale(8),
    elevation: 6,
  },
  userTypeCard: {
    borderRadius: scale(16),
    overflow: 'hidden',
  },
  cardGradient: {
    padding: scale(20),
    minHeight: verticalScale(160),
  },
  cardIcon: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(12),
  },
  cardTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: verticalScale(8),
  },
  cardSubtitle: {
    fontSize: moderateScale(13),
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: verticalScale(12),
    lineHeight: moderateScale(18),
  },
  cardFeatures: {
    gap: verticalScale(4),
  },
  featureText: {
    fontSize: moderateScale(11),
    color: 'rgba(255, 255, 255, 0.8)',
  },
  footer: {
    padding: scale(15),
    alignItems: 'center',
    marginTop: verticalScale(10),
  },
  footerText: {
    fontSize: moderateScale(12),
    color: '#999',
    textAlign: 'center',
    lineHeight: moderateScale(16),
  },
});

export default UserTypeSelection;
