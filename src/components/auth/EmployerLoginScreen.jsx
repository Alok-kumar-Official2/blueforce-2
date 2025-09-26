import { Ionicons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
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
import { sendEmployerLoginOTP, verifyEmployerLoginOTP } from '../../services/auth/employerAuthService';
import { commonStyles } from '../../styles/globalStyles';
import BlueForceButton from '../common/BlueForceButton';
import BlueForceInput from '../common/BlueForceInput';
import LogoWithName from '../common/LogoWithName';

/**
 * Employer Login Screen Component
 * 
 * Two-step authentication process:
 * 1. Enter phone number → Send OTP to WhatsApp
 * 2. Enter OTP → Verify and login
 */
const EmployerLoginScreen = ({ onBack, onSignupPress }) => {
  const insets = useSafeAreaInsets();
  const { loginWithOTP } = useAuth();
  
  // State management
  const [step, setStep] = useState(1); // 1: Phone input, 2: OTP input
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpData, setOtpData] = useState(null); // Store OTP response data
  const [countdown, setCountdown] = useState(0);
  
  // Refs
  const otpInputRef = useRef(null);
  const countdownRef = useRef(null);

  // Handle back navigation
  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setOtp('');
      setOtpData(null);
      setCountdown(0);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    } else {
      onBack();
    }
  };

  // Validate phone number
  const validatePhoneNumber = () => {
    const cleanPhone = phoneNumber.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid 10-digit phone number');
      return false;
    }
    return true;
  };

  // Start countdown timer
  const startCountdown = () => {
    setCountdown(300); // 5 minutes
    countdownRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(countdownRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Format countdown time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle send OTP
  const handleSendOTP = async () => {
    if (!validatePhoneNumber()) return;

    setLoading(true);
    try {
      const response = await sendEmployerLoginOTP(phoneNumber);

      if (response.success) {
        setOtpData(response);
        setOtp(''); // Clear any existing OTP
        setStep(2);
        startCountdown();

        // Focus OTP input after a small delay to ensure component is rendered
        setTimeout(() => {
          otpInputRef.current?.focus();
        }, 100);

        Alert.alert(
          'OTP Sent!',
          `OTP has been sent to your WhatsApp number ${phoneNumber}. Valid for 5 minutes.`
        );
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  // Handle verify OTP
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const response = await verifyEmployerLoginOTP(otpData.otpId, otp, phoneNumber);

      if (response.success) {
        // Use AuthContext to handle login with employer data
        await loginWithOTP(response.token, {
          ...response.user,
          userType: 'employer',
          organization: response.organization
        });

        Alert.alert(
          'Login Successful!',
          'Welcome back to BlueForce!'
        );
      }
    } catch (error) {
      Alert.alert('Login Failed', error.message || 'Invalid OTP. Please try again.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOTP = async () => {
    if (countdown > 0) return;

    setLoading(true);
    try {
      const response = await sendEmployerLoginOTP(phoneNumber);

      if (response.success) {
        setOtpData(response);
        startCountdown();
        setOtp('');

        Alert.alert('OTP Resent!', 'A new OTP has been sent to your WhatsApp.');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[commonStyles.authContainer, { paddingTop: insets.top }]}>
      <KeyboardAvoidingView
        style={commonStyles.authScrollView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={commonStyles.authScrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={commonStyles.authHeader}>
            <TouchableOpacity style={commonStyles.authBackButton} onPress={handleBack}>
              <Ionicons name="arrow-back" size={24} color="#000000" />
            </TouchableOpacity>
          </View>

          {/* Logo */}
          <LogoWithName size="medium" />

          {/* Content */}
          <View style={commonStyles.authContent}>
            <Text style={commonStyles.authTitle}>
              {step === 1 ? 'Employer Login' : 'Verify OTP'}
            </Text>
            <Text style={commonStyles.authSubtitle}>
              {step === 1 
                ? 'Enter your phone number to receive OTP on WhatsApp'
                : `Enter the 6-digit OTP sent to ${phoneNumber}`
              }
            </Text>

            {step === 1 ? (
              // Phone Input Step
              <View style={commonStyles.authFormContainer}>
                <BlueForceInput
                  label="Phone Number"
                  placeholder="9876543210"
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  maxLength={10}
                  leftIcon={
                    <Image 
                      source={require('../../../assets/images/whatsapp_logo.png')} 
                      style={styles.whatsappIcon}
                      resizeMode="contain"
                    />
                  }
                  autoFocus
                />

                <BlueForceButton
                  title="Send OTP"
                  onPress={handleSendOTP}
                  loading={loading}
                  style={commonStyles.authButton}
                />

                {/* Sign up link */}
                <View style={styles.signupContainer}>
                  <Text style={styles.signupText}>Don't have an account? </Text>
                  <TouchableOpacity onPress={onSignupPress}>
                    <Text style={styles.signupLink}>Sign up now →</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              // OTP Input Step
              <View style={commonStyles.authFormContainer}>
                <BlueForceInput
                  ref={otpInputRef}
                  label="Enter OTP"
                  placeholder="6-digit OTP"
                  value={otp}
                  onChangeText={(text) => {
                    // Ensure only numbers are entered and limit to 6 digits
                    const numericValue = text.replace(/[^0-9]/g, '').slice(0, 6);
                    setOtp(numericValue);
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  leftIcon="lock-closed-outline"
                  autoFocus
                  textContentType="oneTimeCode"
                  selectTextOnFocus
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

                {/* Resend OTP */}
                <TouchableOpacity
                  style={[styles.resendButton, countdown > 0 && styles.resendButtonDisabled]}
                  onPress={handleResendOTP}
                  disabled={countdown > 0 || loading}
                >
                  <Text style={[styles.resendText, countdown > 0 && styles.resendTextDisabled]}>
                    {countdown > 0 ? `Resend OTP in ${formatTime(countdown)}` : 'Resend OTP'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  // Custom styles specific to Employer Login Screen
  whatsappIcon: {
    width: 25,
    height: 25,
  },
  countdownText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: '#007AFF',
    textAlign: 'center',
    marginTop: -10,
  },
  resendButton: {
    alignItems: 'center',
    paddingVertical: 15,
  },
  resendButtonDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
    color: '#007AFF',
  },
  resendTextDisabled: {
    color: '#999999',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  signupText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  signupLink: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: '#007AFF',
    fontWeight: '600',
  },
});

export default React.memo(EmployerLoginScreen);
