import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import { completeRegistration, sendRegistrationOTP } from '../../services/auth/otpAuthService';
import { commonStyles } from '../../styles/globalStyles';
import BlueForceButton from '../common/BlueForceButton';
import BlueForceInput from '../common/BlueForceInput';
import LogoWithName from '../common/LogoWithName';

/**
 * Jobseeker Signup Screen Component
 * 
 * Collects user information and sends OTP for verification
 * Flow: Fill Form → Send OTP → Verify OTP → Account Created
 */
const JobseekerSignupScreen = ({ onBack, onLoginPress }) => {
  const insets = useSafeAreaInsets();
  const { loginWithOTP } = useAuth();
  
  // State management
  const [step, setStep] = useState(1); // 1: Form, 2: OTP
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpData, setOtpData] = useState(null);
  const [countdown, setCountdown] = useState(0);
  
  // Validation functions
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email.trim());
  };

  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[6-9]\d{9}$/;
    return phoneRegex.test(phone.trim());
  };

  const validateForm = () => {
    if (!formData.firstName.trim()) {
      Alert.alert('Validation Error', 'Please enter your first name');
      return false;
    }
    if (!formData.lastName.trim()) {
      Alert.alert('Validation Error', 'Please enter your last name');
      return false;
    }
    if (!validateEmail(formData.email)) {
      Alert.alert('Validation Error', 'Please enter a valid email address');
      return false;
    }
    if (!validatePhoneNumber(formData.phone)) {
      Alert.alert('Validation Error', 'Please enter a valid 10-digit mobile number');
      return false;
    }
    return true;
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle send OTP for signup
  const handleSendOTP = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      const response = await sendRegistrationOTP(fullName, formData.email, formData.phone);

      if (response.success) {
        setOtpData(response);
        setStep(2);
        startCountdown();

        Alert.alert(
          'OTP Sent!',
          `OTP has been sent to your WhatsApp number ${formData.phone}. Valid for 5 minutes.`
        );
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Handle verify OTP for signup
  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit OTP');
      return;
    }

    if (!otpData?.otpId) {
      Alert.alert('Error', 'OTP session expired. Please try again.');
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      const response = await completeRegistration(
        otpData.otpId,
        otp,
        formData.email,
        formData.phone,
        fullName
      );

      if (response.success) {
        // Use AuthContext to handle login
        // Ensure user type is set correctly for jobseeker registration
        const userWithType = {
          ...response.user,
          userType: 'employee', // Force jobseeker type
          role: 'employee'
        };
        await loginWithOTP(response.token, userWithType);

        Alert.alert(
          'Account Created Successfully!',
          'Welcome to BlueForce! Your account has been created and you are now logged in.'
        );
      }
    } catch (error) {
      Alert.alert('Verification Failed', error.message || 'Invalid OTP. Please try again.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer functions
  const startCountdown = () => {
    setCountdown(300); // 5 minutes
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle back navigation
  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setOtp('');
      setOtpData(null);
      setCountdown(0);
    } else {
      onBack?.();
    }
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 60 : 0}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          bounces={false}
          overScrollMode="never"
        >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
        </View>

        {/* Logo */}
        <View style={styles.logoSection}>
          <LogoWithName size="medium" />
        </View>

        {/* Title */}
        <Text style={styles.title}>
          {step === 1 ? 'Join BlueForce' : 'Verify OTP'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 1
            ? 'Create your jobseeker account to get started'
            : `Enter the 6-digit OTP sent to ${formData.phone}`
          }
        </Text>

        {/* Form */}
            {step === 1 ? (
              // Signup Form Step
              <View style={styles.formContainer}>
              <View style={commonStyles.formRow}>
                <View style={commonStyles.formField}>
                  <BlueForceInput
                    label="First Name"
                    placeholder="first name"
                    value={formData.firstName}
                    onChangeText={(value) => handleInputChange('firstName', value)}
                    autoCapitalize="words"
                  />
                </View>
                <View style={commonStyles.formField}>
                  <BlueForceInput
                    label="Last Name"
                    placeholder="last name"
                    value={formData.lastName}
                    onChangeText={(value) => handleInputChange('lastName', value)}
                    autoCapitalize="words"
                  />
                </View>
              </View>
              
              <BlueForceInput
                label="Email"
                placeholder="example@example.com"
                value={formData.email}
                onChangeText={(value) => handleInputChange('email', value)}
                keyboardType="email-address"
                autoCapitalize="none"
                leftIcon="mail-outline"
              />
              
              <BlueForceInput
                label="Phone"
                placeholder="9876543210"
                value={formData.phone}
                onChangeText={(value) => handleInputChange('phone', value)}
                keyboardType="phone-pad"
                maxLength={10}
                leftIcon={
                  <Image 
                    source={require('../../../assets/images/whatsapp_logo.png')} 
                    style={styles.whatsappIcon}
                    resizeMode="contain"
                  />
                }
              />
              
              <BlueForceButton
                title="Send OTP"
                onPress={handleSendOTP}
                loading={loading}
                style={[commonStyles.authButton, commonStyles.blackButton]}
              />

              {/* Back to login link */}
              <TouchableOpacity style={styles.backToLoginContainer} onPress={onLoginPress}>
                <Ionicons name="arrow-back" size={16} color="#666666" />
                <Text style={styles.backToLoginText}>Back to login</Text>
              </TouchableOpacity>
            </View>
          ) : (
            // OTP Verification Step
            <View style={styles.formContainer}>
              <BlueForceInput
                label="Enter OTP"
                placeholder="6-digit OTP"
                value={otp}
                onChangeText={setOtp}
                keyboardType="number-pad"
                maxLength={6}
                leftIcon="lock-closed-outline"
                autoFocus
              />
              
              {countdown > 0 && (
                <Text style={styles.countdownText}>
                  OTP expires in {formatTime(countdown)}
                </Text>
              )}
              
              <BlueForceButton
                title="Verify OTP"
                onPress={handleVerifyOTP}
                loading={loading}
                style={commonStyles.authButton}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 5,
    marginBottom: 2,
  },
  backButton: {
    padding: 5,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 5,
  },
  title: {
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 3,
  },
  subtitle: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 8,
  },
  formContainer: {
    gap: 8,
  },
  backToLoginContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 4,
    gap: 6,
    minHeight: 24,
    position: 'relative',
  },
  backToLoginText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  whatsappIcon: {
    width: 25,
    height: 25,
  },
  countdownText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: '#007AFF',
    textAlign: 'center',
    marginTop: -5,
  },
});

export default JobseekerSignupScreen;
