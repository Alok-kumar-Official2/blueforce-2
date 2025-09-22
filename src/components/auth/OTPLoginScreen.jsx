import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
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
import { completeOTPLogin, sendLoginOTP } from '../../services/auth/otpAuthService';
import { commonStyles } from '../../styles/globalStyles';
import BlueForceButton from '../common/BlueForceButton';
import BlueForceInput from '../common/BlueForceInput';
import LogoWithName from '../common/LogoWithName';

/**
 * OTP Login Screen Component
 *
 * Two-step authentication process:
 * 1. Enter phone number → Send OTP to WhatsApp
 * 2. Enter OTP → Verify and login
 */
const OTPLoginScreen = ({ onBack, onSignupPress }) => {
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

  // Cleanup countdown on unmount
  useEffect(() => {
    return () => {
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
    };
  }, []);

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

  // Validate phone number
  const validatePhoneNumber = (phone) => {
    const phoneRegex = /^[6-9]\d{9}$/; // Indian mobile number format
    return phoneRegex.test(phone.trim());
  };

  // Handle send OTP
  const handleSendOTP = async () => {
    if (!validatePhoneNumber(phoneNumber)) {
      Alert.alert('Invalid Phone Number', 'Please enter a valid 10-digit mobile number');
      return;
    }

    setLoading(true);
    try {
      const response = await sendLoginOTP(phoneNumber);
      
      if (response.success) {
        setOtpData(response);
        setStep(2);
        startCountdown();
        
        // Focus OTP input after a short delay
        setTimeout(() => {
          otpInputRef.current?.focus();
        }, 500);
        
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
    if (!otp || otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter the 6-digit OTP');
      return;
    }

    if (!otpData?.otpId) {
      Alert.alert('Error', 'OTP session expired. Please request a new OTP.');
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const response = await completeOTPLogin(otpData.otpId, otp, phoneNumber);
      
      if (response.success) {
        // Use AuthContext to handle login
        // Ensure user type is set correctly for jobseeker login
        const userWithType = {
          ...response.user,
          userType: 'employee', // Force jobseeker type
          role: 'employee'
        };
        await loginWithOTP(response.token, userWithType);
        
        Alert.alert(
          'Login Successful!', 
          response.message || 'Welcome back to BlueForce!'
        );
      }
    } catch (error) {
      Alert.alert('Verification Failed', error.message || 'Invalid OTP. Please try again.');
      setOtp(''); // Clear OTP input
    } finally {
      setLoading(false);
    }
  };

  // Handle resend OTP
  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setOtp('');
    setLoading(true);
    try {
      const response = await sendLoginOTP(phoneNumber);
      if (response.success) {
        setOtpData(response);
        startCountdown();
        Alert.alert('OTP Resent', 'A new OTP has been sent to your WhatsApp');
      }
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  // Handle back navigation
  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setOtp('');
      setOtpData(null);
      if (countdownRef.current) {
        clearInterval(countdownRef.current);
      }
      setCountdown(0);
    } else {
      onBack?.();
    }
  };

  return (
    <KeyboardAvoidingView
      style={[commonStyles.authContainer, { paddingTop: insets.top }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={commonStyles.authScrollView}
        contentContainerStyle={commonStyles.authScrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Header */}
        <View style={commonStyles.authHeader}>
          <TouchableOpacity style={commonStyles.authBackButton} onPress={handleBack}>
            <Ionicons name="arrow-back" size={24} color="#000000" />
          </TouchableOpacity>
        </View>

        {/* Logo and Company Name */}
        <LogoWithName size="medium" />

        {/* Content */}
        <View style={commonStyles.authContent}>
          <Text style={commonStyles.authTitle}>
            {step === 1 ? 'Welcome Back!' : 'Verify OTP'}
          </Text>
          <Text style={commonStyles.authSubtitle}>
            {step === 1
              ? 'Enter your mobile number to receive OTP on WhatsApp'
              : `Enter the 6-digit OTP sent to ${phoneNumber}`
            }
          </Text>

          {step === 1 ? (
            // Phone Number Input Step
            <View style={commonStyles.authFormContainer}>
              <BlueForceInput
                label="Mobile Number"
                placeholder="Enter 10-digit mobile number"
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
  );
};

const styles = StyleSheet.create({
  // Custom styles specific to OTP Login Screen
  whatsappIcon: {
    width: 25,
    height: 25,
    // tintColor: '#25D366', // WhatsApp green color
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

export default OTPLoginScreen;
