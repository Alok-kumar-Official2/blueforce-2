import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import EmployerLoginScreen from '../../src/components/auth/EmployerLoginScreen';
import EmployerSignupScreen from '../../src/components/auth/EmployerSignupScreen';

/**
 * Employer Authentication Route
 *
 * Handles employer login and signup flows
 * Switches between login and signup screens
 */
const EmployerAuthScreen = () => {
  const router = useRouter();
  const [currentScreen, setCurrentScreen] = useState('login'); // 'login' or 'signup'

  const handleBack = () => {
    router.back();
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
        <EmployerLoginScreen
          onBack={handleBack}
          onSignupPress={handleSignupPress}
        />
      ) : (
        <EmployerSignupScreen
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

export default EmployerAuthScreen;
