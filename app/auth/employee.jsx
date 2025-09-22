import { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import OTPLoginScreen from '../../src/components/auth/OTPLoginScreen';
import JobseekerSignupScreen from '../../src/components/auth/JobseekerSignupScreen';

/**
 * Employee (Jobseeker) Authentication Route
 *
 * This route handles both login and signup for jobseekers
 * Flow: Login/Signup Selection → Form → OTP → Success → Navigate to Tabs
 */
const EmployeeAuthScreen = () => {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState('login'); // 'login' or 'signup'

  const handleBack = () => {
    if (currentScreen === 'signup') {
      setCurrentScreen('login');
    } else {
      router.back();
    }
  };

  const handleSignupPress = () => {
    setCurrentScreen('signup');
  };

  const handleLoginPress = () => {
    setCurrentScreen('login');
  };

  return (
    <View style={styles.container}>
      {currentScreen === 'login' ? (
        <OTPLoginScreen
          onBack={handleBack}
          onSignupPress={handleSignupPress}
        />
      ) : (
        <JobseekerSignupScreen
          onBack={handleBack}
          onLoginPress={handleLoginPress}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
});

export default EmployeeAuthScreen;
