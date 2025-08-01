import React, { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import SplashScreen from './SplashScreen';
import UserTypeSelection from './UserTypeSelection';
import EmployeeAuth from './EmployeeAuth';
import EmployerAuth from './EmployerAuth';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'expo-router';

const AuthFlow = () => {
  const [currentScreen, setCurrentScreen] = useState('splash'); // 'splash', 'userType', 'employee', 'employer'
  const { token, loading, userType } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // If user is already authenticated, navigate to appropriate dashboard
    if (!loading && token) {
      if (userType === 'employer') {
        router.push('/employer/Home');
      } else {
        router.push('/(tabs)/Home');
      }
    }
  }, [token, loading, userType]);

  // Don't render anything if we're loading or user is authenticated
  if (loading || token) {
    return <View style={styles.container} />;
  }

  const handleSplashComplete = () => {
    setCurrentScreen('userType');
  };

  const handleUserTypeSelect = (userType) => {
    if (userType === 'employee') {
      setCurrentScreen('employee');
    } else if (userType === 'employer') {
      setCurrentScreen('employer');
    }
  };

  const handleBackToUserType = () => {
    setCurrentScreen('userType');
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'splash':
        return <SplashScreen onComplete={handleSplashComplete} />;
      
      case 'userType':
        return <UserTypeSelection onSelectUserType={handleUserTypeSelect} />;
      
      case 'employee':
        return <EmployeeAuth onBack={handleBackToUserType} />;
      
      case 'employer':
        return <EmployerAuth onBack={handleBackToUserType} />;
      
      default:
        return <SplashScreen onComplete={handleSplashComplete} />;
    }
  };

  return (
    <View style={styles.container}>
      {renderCurrentScreen()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default AuthFlow;
