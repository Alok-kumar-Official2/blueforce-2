import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useAuth } from '../../contexts/AuthContext';
import AnimatedLogo from '../common/AnimatedLogo';
import UserTypeSelection from './UserTypeSelection';

const AuthFlow = () => {
  // Disabled animated logo - keeping the code for future use
  const [showLogo, setShowLogo] = useState(false); // Changed from true to false to skip logo
  const [hasNavigated, setHasNavigated] = useState(false);
  const { token, loading, userType } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is already authenticated, navigate to appropriate dashboard
    // Add check to prevent multiple navigation attempts
    if (!loading && token && userType && !hasNavigated) {
      setHasNavigated(true);
      if (userType === 'employer') {
        router.replace('/employer/Home');
      } else {
        router.replace('/(tabs)/Home');
      }
    }
  }, [token, loading, userType, router, hasNavigated]);

  // Commented out the animated logo timer - keeping for future use
  // useEffect(() => {
  //   // Show animated logo for 2 seconds then go to user type selection
  //   const timer = setTimeout(() => {
  //     setShowLogo(false);
  //   }, 2000);
  //
  //   return () => clearTimeout(timer);
  // }, []);

  // Show animated logo while loading auth state
  if (loading) {
    return (
      <View style={styles.splashContainer}>
        <AnimatedLogo size="large" showCompanyName={true} />
      </View>
    );
  }

  // If authenticated, show logo briefly while navigating
  if (token && userType) {
    return (
      <View style={styles.splashContainer}>
        <AnimatedLogo size="large" showCompanyName={true} />
      </View>
    );
  }

  // Animated logo code kept for future use but disabled
  // if (showLogo) {
  //   return (
  //     <View style={styles.splashContainer}>
  //       <AnimatedLogo size="large" showCompanyName={true} />
  //     </View>
  //   );
  // }

  const handleUserTypeSelect = (userType) => {
    if (userType === 'employee') {
      router.push('/auth/employee');
    } else if (userType === 'employer') {
      router.push('/auth/employer');
    }
  };

  // Show user type selection
  return (
    <View style={styles.container}>
      <UserTypeSelection onSelectUserType={handleUserTypeSelect} />
    </View>
  );

};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default AuthFlow;
