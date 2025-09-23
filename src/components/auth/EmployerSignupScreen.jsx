import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { INDIAN_STATES } from '../../constants/indianStates';
import { useAuth } from '../../contexts/AuthContext';
import { getIndustries } from '../../services/api/publicApi';
import {
  formatOrganizationData,
  sendEmployerRegistrationOTP,
  validateEmployerFormData,
  verifyEmployerRegistrationOTP
} from '../../services/auth/employerAuthService';
import { commonStyles } from '../../styles/globalStyles';
import BlueForceButton from '../common/BlueForceButton';
import BlueForceDropdown from '../common/BlueForceDropdown';
import BlueForceInput from '../common/BlueForceInput';
import LogoWithName from '../common/LogoWithName';

/**
 * Employer Signup Screen Component
 * 
 * Collects employer information and sends OTP for verification
 * Flow: Fill Form → Send OTP → Verify OTP → Account Created
 */
const EmployerSignupScreen = ({ onBack, onLoginPress }) => {
  const insets = useSafeAreaInsets();
  const { loginWithOTP } = useAuth();
  
  // State management
  const [step, setStep] = useState(1); // 1: Form, 2: OTP
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    organizationName: '',
    industry: '',
    city: '',
    state: '',
    organizationSize: ''
  });
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpData, setOtpData] = useState(null);
  const [countdown, setCountdown] = useState(0);

  // Industries data
  const [industries, setIndustries] = useState([]);
  const [industriesLoading, setIndustriesLoading] = useState(false);

  // Keyboard handling
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Load industries on component mount
  useEffect(() => {
    loadIndustries();
  }, []);

  // Keyboard event listeners
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener('keyboardDidShow', () => {
      setKeyboardVisible(true);
    });
    const keyboardDidHideListener = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardVisible(false);
    });

    return () => {
      keyboardDidShowListener?.remove();
      keyboardDidHideListener?.remove();
    };
  }, []);

  const loadIndustries = async () => {
    try {
      setIndustriesLoading(true);
      const response = await getIndustries();

      console.log('Industries loaded:', response);

      // Transform industries data for dropdown
      const industriesOptions = response.industries?.map(industry => ({
        code: industry.code,
        label: industry.label
      })) || [];

      setIndustries(industriesOptions);
    } catch (error) {
      console.error('Error loading industries:', error);
      Alert.alert('Error', 'Failed to load industries. Please try again.');
    } finally {
      setIndustriesLoading(false);
    }
  };

  // Handle input changes
  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle back navigation
  const handleBack = () => {
    if (step === 2) {
      setStep(1);
      setOtp('');
      setOtpData(null);
      setCountdown(0);
    } else {
      onBack();
    }
  };

  // Validate form
  const validateForm = () => {
    const errors = validateEmployerFormData(formData);

    if (errors.length > 0) {
      Alert.alert('Validation Error', errors[0]);
      return false;
    }

    return true;
  };

  // Start countdown timer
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

  // Format countdown time
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Handle send OTP for signup
  const handleSendOTP = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      const organizationData = formatOrganizationData(formData);

      const response = await sendEmployerRegistrationOTP(
        fullName,
        formData.email,
        formData.phone,
        organizationData
      );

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

  // Handle verify OTP
  const handleVerifyOTP = async () => {
    if (otp.length !== 6) {
      Alert.alert('Invalid OTP', 'Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      const fullName = `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      const organizationData = formatOrganizationData(formData);

      const response = await verifyEmployerRegistrationOTP(
        otpData.otpId,
        otp,
        fullName,
        formData.email,
        formData.phone,
        organizationData
      );

      if (response.success) {
        // Use AuthContext to handle login with employer data
        await loginWithOTP(response.token, {
          ...response.user,
          userType: 'employer',
          organization: response.organization
        });

        Alert.alert(
          'Account Created Successfully!',
          'Welcome to BlueForce! Your employer account has been created and you are now logged in.'
        );
      }
    } catch (error) {
      Alert.alert('Verification Failed', error.message || 'Invalid OTP. Please try again.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView
        style={[styles.keyboardContainer, { paddingTop: insets.top }]}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        enabled={true}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={[
            styles.scrollContent,
            keyboardVisible && styles.scrollContentKeyboard
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid={true}
          bounces={true}
          overScrollMode="auto"
          scrollEnabled={true}
          nestedScrollEnabled={true}
          automaticallyAdjustKeyboardInsets={Platform.OS === 'ios'}
          automaticallyAdjustContentInsets={false}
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
        <View style={styles.titleSection}>
          <Text style={styles.title}>
            {step === 1 ? 'Join blueforce' : 'Verify OTP'}
          </Text>
          <Text style={styles.subtitle}>
            {step === 1 
              ? 'Create your profile to recruit talent'
              : `Enter the 6-digit OTP sent to ${formData.phone}`
            }
          </Text>
        </View>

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

              <View style={commonStyles.formRow}>
                <View style={commonStyles.formField}>
                  <BlueForceInput
                    label="Organization Name"
                    placeholder="organization name"
                    value={formData.organizationName}
                    onChangeText={(value) => handleInputChange('organizationName', value)}
                    autoCapitalize="words"
                  />
                </View>
                <View style={commonStyles.formField}>
                  <BlueForceDropdown
                    label="Industry"
                    placeholder="Select industry"
                    value={formData.industry}
                    onSelect={(value) => handleInputChange('industry', value)}
                    options={industries}
                    searchable={true}
                    leftIcon="business-outline"
                    disabled={industriesLoading}
                  />
                </View>
              </View>

              <View style={commonStyles.formRow}>
                <View style={commonStyles.formField}>
                  <BlueForceInput
                    label="City"
                    placeholder="Enter city"
                    value={formData.city}
                    onChangeText={(value) => handleInputChange('city', value)}
                    autoCapitalize="words"
                  />
                </View>
                <View style={commonStyles.formField}>
                  <BlueForceDropdown
                    label="State"
                    placeholder="Select your state"
                    value={formData.state}
                    onSelect={(value) => handleInputChange('state', value)}
                    options={INDIAN_STATES}
                    searchable={true}
                    leftIcon="location-outline"
                  />
                </View>
              </View>

              <BlueForceInput
                label="Organization Size"
                placeholder="Enter number of employees"
                value={formData.organizationSize}
                onChangeText={(value) => handleInputChange('organizationSize', value)}
                keyboardType="numeric"
                inputMode="numeric"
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
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingBottom: 100, // Increased for better keyboard clearance
    minHeight: '100%', // Ensure content takes full height
  },
  scrollContentKeyboard: {
    paddingBottom: 200, // Extra padding when keyboard is visible
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    gap: 15,
  },
  backButton: {
    padding: 5,
  },
  logoSection: {
    alignItems: 'center',
    marginBottom: 4,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 12,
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
    gap: 12,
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

export default React.memo(EmployerSignupScreen);
