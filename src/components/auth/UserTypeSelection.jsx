import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
    Alert,
    Animated,
    Dimensions,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LogoWithName from '../common/LogoWithName';
import { LocationService } from '../../services/locationService';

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
  
  // Location detection state
  const [locationData, setLocationData] = useState(null);
  const [locationDetected, setLocationDetected] = useState(false);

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

    // Initialize location detection
    initializeLocationDetection();
  }, []);

  // Location detection initialization
  const initializeLocationDetection = async () => {
    try {
      // First check if we already have pending location data
      const pendingLocationString = await AsyncStorage.getItem('pending_location_data');
      if (pendingLocationString) {
        const pendingLocation = JSON.parse(pendingLocationString);
        console.log('Using existing pending location data:', pendingLocation);
        setLocationData(pendingLocation);
        setLocationDetected(true);
        return;
      }

      // Then check if we have cached location from LocationService
      const cachedLocation = await LocationService.getCachedLocation();
      
      if (cachedLocation) {
        console.log('Using cached location from LocationService:', cachedLocation);
        setLocationData(cachedLocation);
        setLocationDetected(true);
        return;
      }

      // If no cached location, request permission and detect location
      await requestLocationAccess();
    } catch (error) {
      console.error('Location initialization error:', error);
    }
  };

  const requestLocationAccess = async () => {
    try {
      // Show location permission alert for better user experience
      Alert.alert(
        'Location Access',
        'BlueForce would like to access your location to show nearby job opportunities. This will help us provide better job matches for you.',
        [
          {
            text: 'Not Now',
            style: 'cancel',
            onPress: () => {
              console.log('User declined location access');
            }
          },
          {
            text: 'Allow Location',
            onPress: async () => {
              try {
                console.log('User allowed location access, detecting location...');
                const location = await LocationService.getCurrentLocation(false); // Force fresh location
                
                if (location) {
                  console.log('Location detected:', location);
                  setLocationData(location);
                  setLocationDetected(true);
                  
                  // Show success message
                  setTimeout(() => {
                    Alert.alert(
                      'Location Detected',
                      `Found: ${location.city}, ${location.state}\n\nThis will be added to your profile automatically when you sign up or log in.`,
                      [{ text: 'OK' }]
                    );
                  }, 500);
                }
              } catch (error) {
                console.error('Location detection failed:', error);
                Alert.alert(
                  'Location Detection Failed',
                  'Could not detect your location automatically. You can add your location manually in your profile after signing up.',
                  [{ text: 'OK' }]
                );
              }
            }
          }
        ],
        { cancelable: false }
      );
    } catch (error) {
      console.error('Location request error:', error);
    }
  };

  const handleUserTypeSelect = async (userType) => {
    try {
      // Store location data in AsyncStorage for later use after auth
      if (locationData) {
        await AsyncStorage.setItem('pending_location_data', JSON.stringify(locationData));
        console.log('Stored location data for post-auth processing:', locationData);
      }

      onSelectUserType && onSelectUserType(userType);
    } catch (error) {
      console.error('Error storing location data:', error);
      // Still proceed with user type selection even if location storage fails
      onSelectUserType && onSelectUserType(userType);
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor="#FFFFFF"
      />

      <View style={styles.background}>
        {/* Header with logo */}
        <View style={styles.header}>
          <Animated.View
            style={{
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }}
          >
            <LogoWithName size="medium" />
          </Animated.View>
           
        </View>

        {/* Title and description */}
        <Animated.View
          style={[
            styles.titleContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            }
          ]}
        >
          <Text style={styles.title}>Choose Your Path</Text>
          <Text style={styles.subtitle}>
            Select how you'd like to use BlueForce
          </Text>
        </Animated.View>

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
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardIcon}>
                      <Ionicons name="person" size={scale(24)} color="#000000" />
                    </View>
                    <Text style={styles.cardTitle}>I'm Looking for a Job</Text>
                  </View>
                  <Text style={styles.cardSubtitle}>
                    Find your dream career and connect with top employers
                  </Text>
                  <View style={styles.cardFeatures}>
                    <Text style={styles.featureText}>• Browse thousands of jobs</Text>
                    <Text style={styles.featureText}>• Apply with one click</Text>
                    <Text style={styles.featureText}>• Track applications</Text>
                  </View>
                </View>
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
                <View style={styles.cardContent}>
                  <View style={styles.cardHeader}>
                    <View style={styles.cardIcon}>
                      <Ionicons name="briefcase" size={scale(24)} color="#000000" />
                    </View>
                    <Text style={styles.cardTitle}>I'm Hiring Talent</Text>
                  </View>
                  <Text style={styles.cardSubtitle}>
                    Post jobs and find the perfect candidates for your team
                  </Text>
                  <View style={styles.cardFeatures}>
                    <Text style={styles.featureText}>• Post unlimited jobs</Text>
                    <Text style={styles.featureText}>• Access talent pool</Text>
                    <Text style={styles.featureText}>• Manage applications</Text>
                  </View>
                </View>
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Location Status */}
          {locationDetected && locationData && (
            <Animated.View
              style={[
                styles.locationStatus,
                { opacity: fadeAnim }
              ]}
            >
              <View style={styles.locationIndicator}>
                <Ionicons name="location" size={scale(12)} color="#4CAF50" />
                <Text style={styles.locationText}>
                  Location detected: {locationData.city}, {locationData.state}
                </Text>
              </View>
            </Animated.View>
          )}

          {/* Footer */}
          <Animated.View
            style={[
              styles.footer,
              { opacity: fadeAnim }
            ]}
          >
            <Text style={styles.footerText}>
              By continuing, you agree to our Terms of Service and Privacy Policy
            </Text>
          </Animated.View>
        
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  background: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: scale(20),
    justifyContent: 'space-between',
  },
  header: {
    alignItems: 'center',
    paddingTop: verticalScale(15),
    paddingBottom: verticalScale(10),
    justifyContent: 'center',
  },

  content: {
    flex: 1,
    justifyContent: 'space-between',
  },
  titleContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  title: {
    fontSize: moderateScale(20),
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: verticalScale(6),
  },
  subtitle: {
    fontSize: moderateScale(13),
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    marginBottom: verticalScale(15),
    lineHeight: moderateScale(18),
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: verticalScale(15),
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
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E5E5E5',
  },
  cardContent: {
    padding: scale(14),
    minHeight: verticalScale(100),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(8),
    gap: scale(12),
  },
  cardIcon: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardTitle: {
    fontSize: moderateScale(17),
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    flex: 1,
  },
  cardSubtitle: {
    fontSize: moderateScale(12),
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    marginBottom: verticalScale(8),
    lineHeight: moderateScale(16),
    textAlign: 'left',
  },
  cardFeatures: {
    gap: verticalScale(4),
  },
  featureText: {
    fontSize: moderateScale(10),
    fontFamily: 'Poppins-Regular',
    color: '#999999',
  },
  locationStatus: {
    alignItems: 'center',
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(20),
  },
  locationIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F5E8',
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(6),
    borderRadius: scale(16),
    gap: scale(4),
  },
  locationText: {
    fontSize: moderateScale(10),
    fontFamily: 'Poppins-Regular',
    color: '#4CAF50',
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: verticalScale(8),
    paddingTop: verticalScale(5),
  },
  footerText: {
    fontSize: moderateScale(9),
    fontFamily: 'Poppins-Regular',
    color: '#999999',
    textAlign: 'center',
    lineHeight: moderateScale(12),
  },
});

export default UserTypeSelection;
