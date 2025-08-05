import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';
import AnimatedLogo from '../common/AnimatedLogo';
import EmailOTPModal from './EmailOTPModal';
import MobileOTPModal from './MobileOTPModal';
import SimpleGoogleButton from './SimpleGoogleButton';

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const EmployeeAuth = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const [authType, setAuthType] = useState('signin'); // 'signin' or 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Verification states
  const [verificationStatus, setVerificationStatus] = useState({
    mobile: false,
    email: false,
  });
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const { login, signup } = useAuth();
  const router = useRouter();


  // Verification helper functions
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    return /^[6-9]\d{9}$/.test(phone);
  };

  const canVerifyMobile = () => {
    return phone && isValidPhone(phone);
  };

  const canVerifyEmail = () => {
    return email && isValidEmail(email);
  };

  const canRegister = () => {
    return (
      name &&
      email &&
      phone &&
      password &&
      verificationStatus.mobile &&
      verificationStatus.email
    );
  };

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Verification handlers
  const handleMobileVerify = () => {
    if (!canVerifyMobile()) {
      Alert.alert('Invalid Phone', 'Please enter a valid 10-digit mobile number');
      return;
    }
    setShowMobileModal(true);
  };

  const handleEmailVerify = () => {
    if (!canVerifyEmail()) {
      Alert.alert('Invalid Email', 'Please enter a valid email address');
      return;
    }
    setShowEmailModal(true);
  };

  const handleVerificationSuccess = (type) => {
    setVerificationStatus(prev => ({ ...prev, [type]: true }));

    if (type === 'mobile') {
      setShowMobileModal(false);
    } else {
      setShowEmailModal(false);
    }
  };

  // Reset verification when phone/email changes
  const handlePhoneChange = (value) => {
    setPhone(value);
    if (verificationStatus.mobile) {
      setVerificationStatus(prev => ({ ...prev, mobile: false }));
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    if (verificationStatus.email) {
      setVerificationStatus(prev => ({ ...prev, email: false }));
    }
  };

  const handleSignIn = async () => {
    try {
      setLoading(true);
      setLoadingMessage('Signing you in...');

      // Validation
      if (!email.trim()) {
        Alert.alert('Error', 'Please enter your email address');
        return;
      }

      if (!password.trim()) {
        Alert.alert('Error', 'Please enter your password');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      setLoadingMessage('Authenticating credentials...');
      const response = await login({
        email: email.trim(),
        password: password.trim()
      });

      if (response && response.token) {
        setLoadingMessage('Login successful! Redirecting...');
        setTimeout(() => {
          router.push('/(tabs)/Home');
        }, 1000);
      } else {
        throw new Error('Login failed - no token received');
      }
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Sign in failed');
      setLoading(false);
      setLoadingMessage('');
    } finally {
      // Ensure loading is cleared even if there's an error
      setTimeout(() => {
        setLoading(false);
        setLoadingMessage('');
      }, 100);
    }
  };

  const handleSignUp = async () => {
    try {
      setLoading(true);
      setLoadingMessage('Preparing registration...');

      // Validation
      if (!name.trim()) {
        Alert.alert('Error', 'Please enter your name');
        return;
      }

      if (!phone.trim()) {
        Alert.alert('Error', 'Please enter your phone number');
        return;
      }

      if (!email.trim()) {
        Alert.alert('Error', 'Please enter your email address');
        return;
      }

      if (!password.trim()) {
        Alert.alert('Error', 'Please enter your password');
        return;
      }

      if (password.length < 6) {
        Alert.alert('Error', 'Password must be at least 6 characters long');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      // Check verification status and show specific alerts
      if (!verificationStatus.mobile && !verificationStatus.email) {
        Alert.alert(
          'Verification Required',
          'Please verify both your mobile number and email address before creating your account.',
          [
            {
              text: 'Verify Mobile',
              onPress: () => {
                if (canVerifyMobile()) {
                  handleMobileVerify();
                } else {
                  Alert.alert('Invalid Phone', 'Please enter a valid 10-digit mobile number first');
                }
              }
            },
            {
              text: 'Verify Email',
              onPress: () => {
                if (canVerifyEmail()) {
                  handleEmailVerify();
                } else {
                  Alert.alert('Invalid Email', 'Please enter a valid email address first');
                }
              }
            },
            { text: 'Cancel', style: 'cancel' }
          ]
        );
        return;
      }

      if (!verificationStatus.mobile) {
        Alert.alert(
          'Mobile Verification Required',
          'Please verify your mobile number before creating your account.',
          [
            {
              text: 'Verify Now',
              onPress: () => {
                if (canVerifyMobile()) {
                  handleMobileVerify();
                } else {
                  Alert.alert('Invalid Phone', 'Please enter a valid 10-digit mobile number first');
                }
              }
            },
            { text: 'Cancel', style: 'cancel' }
          ]
        );
        return;
      }

      if (!verificationStatus.email) {
        Alert.alert(
          'Email Verification Required',
          'Please verify your email address before creating your account.',
          [
            {
              text: 'Verify Now',
              onPress: () => {
                if (canVerifyEmail()) {
                  handleEmailVerify();
                } else {
                  Alert.alert('Invalid Email', 'Please enter a valid email address first');
                }
              }
            },
            { text: 'Cancel', style: 'cancel' }
          ]
        );
        return;
      }

      setLoadingMessage('Creating your account...');
      const response = await signup({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        password: password.trim(),
        role: 'jobseeker'
      });

      if (response && response.token) {
        setLoadingMessage('Account created! Redirecting...');
        setTimeout(() => {
          router.push('/(tabs)/Home');
        }, 1000);
      } else {
        setLoadingMessage('Registration successful!');
        setTimeout(() => {
          Alert.alert('Success', 'Registration successful! Please check your email for confirmation link.');
          setAuthType('signin');
        }, 1000);
      }
    } catch (err) {
      Alert.alert('Registration Failed', err.message || 'Sign up failed');
      setLoading(false);
      setLoadingMessage('');
    } finally {
      // Ensure loading is cleared even if there's an error
      setTimeout(() => {
        setLoading(false);
        setLoadingMessage('');
      }, 100);
    }
  };

  const toggleAuthType = () => {
    setAuthType(authType === 'signin' ? 'signup' : 'signin');
    // Clear form when switching
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
  };

  // Google Sign-In handler - REMOVED (using SimpleGoogleButton component instead)
  /*
  const handleGoogleSignIn = async () => {
    try {
      setGoogleLoading(true);
      console.log('🚀 Starting REAL Google Sign-In...');

      // Import the real Google auth service
      const { realGoogleAuth } = await import('../../services/auth/realGoogleAuth');

      // Start real Google Sign-In
      const result = await realGoogleAuth.signIn();

      if (result.success) {
        Alert.alert('Welcome!', `Successfully signed in as ${result.userInfo.name}!`, [
          {
            text: 'OK',
            onPress: () => router.push('/(tabs)/Home')
          }
        ]);
      }
              const mockToken = 'mock_google_token_' + Date.now();

              console.log('🎯 MOCK GOOGLE TOKEN:');
              console.log('📋 Token:', mockToken);
              console.log('🔗 API_BASE:', API_BASE);
              console.log('🔗 Full URL:', `${API_BASE}/auth/jobseeker/google/mobile`);

              // Test backend call with mock token
              try {
                console.log('🚀 Testing backend call...');
                const response = await fetch(`${API_BASE}/auth/jobseeker/google/mobile`, {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    id_token: mockToken,
                    platform: 'mobile',
                  }),
                });

                console.log('� Backend Response Status:', response.status);

                if (response.ok) {
                  const data = await response.json();
                  console.log('✅ Backend response:', data);
                  Alert.alert('Success', 'Backend connection successful!');
                } else {
                  const errorData = await response.text();
                  console.log('❌ Backend Error:', errorData);
                  Alert.alert('Backend Test', `Status: ${response.status}\nThis is expected until backend is ready.`);
                }
              } catch (error) {
                console.log('❌ Network Error Details:');
                console.log('   - Error message:', error.message);
                console.log('   - Error name:', error.name);
                console.log('   - API_BASE value:', API_BASE);

                Alert.alert(
                  'Network Test Result',
                  `Error: ${error.message}\n\nAPI Base: ${API_BASE}\n\nCheck console for detailed logs.`,
                  [{ text: 'OK' }]
                );
              }
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );

    } catch (error) {
      console.error('❌ Google Sign-In failed:', error);
      console.error('❌ Error details:', error.stack);

      let errorMessage = 'Google Sign-In failed. Please try again.';

      if (error.message.includes('cancelled')) {
        errorMessage = 'Sign-in was cancelled.';
      } else if (error.message.includes('network')) {
        errorMessage = 'Network error. Please check your connection.';
      } else if (error.message.includes('makeRedirectUri')) {
        errorMessage = 'Configuration error. Please check your setup.';
      }

      Alert.alert('Sign-In Failed', errorMessage);
    } finally {
      setGoogleLoading(false);
    }
  };
  */

  // Debug: Log current state
  console.log('EmployeeAuth render - loading:', loading, 'authType:', authType);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      
      <KeyboardAvoidingView 
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <LinearGradient
          colors={['#F8FAFE', '#FFFFFF']}
          style={styles.gradient}
        >
          {/* Header */}
          <Animated.View 
            style={[
              styles.header,
              {
                opacity: fadeAnim,
                transform: [{ translateY: slideAnim }],
              }
            ]}
          >
            <TouchableOpacity style={styles.backButton} onPress={onBack}>
              <Ionicons name="arrow-back" size={24} color="#4A90E2" />
            </TouchableOpacity>
            
            <AnimatedLogo size="small" showText={false} />
            
            <Text style={styles.headerTitle}>
              {authType === 'signin' ? 'Welcome Back!' : 'Join BlueForce'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {authType === 'signin' 
                ? 'Sign in to continue your job search' 
                : 'Create your account to get started'
              }
            </Text>
          </Animated.View>

          {/* Form */}
          <ScrollView style={styles.formContainer} showsVerticalScrollIndicator={false}>
            <Animated.View 
              style={[
                styles.form,
                {
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnim }],
                }
              ]}
            >
              {authType === 'signup' && (
                <>
                  <View style={styles.inputContainer}>
                    <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Full Name"
                      value={name}
                      onChangeText={setName}
                      autoCapitalize="words"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="call-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={[styles.input, authType === 'signup' && phone && styles.inputWithVerification]}
                      placeholder="Phone Number"
                      value={phone}
                      onChangeText={handlePhoneChange}
                      keyboardType="phone-pad"
                      maxLength={10}
                    />
                    {/* Phone Verification */}
                    {authType === 'signup' && phone && (
                      <TouchableOpacity
                        style={styles.verificationButton}
                        onPress={verificationStatus.mobile ? null : handleMobileVerify}
                        disabled={!canVerifyMobile() || verificationStatus.mobile}
                      >
                        <Ionicons
                          name={
                            verificationStatus.mobile
                              ? "checkmark-circle"
                              : canVerifyMobile()
                                ? "shield-outline"
                                : "shield-outline"
                          }
                          size={16}
                          color={
                            verificationStatus.mobile
                              ? "#10B981"
                              : canVerifyMobile()
                                ? "#4A90E2"
                                : "#9CA3AF"
                          }
                        />
                        <Text style={[
                          styles.verifyText,
                          {
                            color: verificationStatus.mobile
                              ? "#10B981"
                              : canVerifyMobile()
                                ? "#4A90E2"
                                : "#9CA3AF"
                          }
                        ]}>
                          {verificationStatus.mobile ? "Verified" : "Verify"}
                        </Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </>
              )}

              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, authType === 'signup' && email && styles.inputWithVerification]}
                  placeholder="Email Address"
                  value={email}
                  onChangeText={handleEmailChange}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                {/* Email Verification */}
                {authType === 'signup' && email && (
                  <TouchableOpacity
                    style={styles.verificationButton}
                    onPress={verificationStatus.email ? null : handleEmailVerify}
                    disabled={!canVerifyEmail() || verificationStatus.email}
                  >
                    <Ionicons
                      name={
                        verificationStatus.email
                          ? "checkmark-circle"
                          : canVerifyEmail()
                            ? "shield-outline"
                            : "shield-outline"
                      }
                      size={16}
                      color={
                        verificationStatus.email
                          ? "#10B981"
                          : canVerifyEmail()
                            ? "#4A90E2"
                            : "#9CA3AF"
                      }
                    />
                    <Text style={[
                      styles.verifyText,
                      {
                        color: verificationStatus.email
                          ? "#10B981"
                          : canVerifyEmail()
                            ? "#4A90E2"
                            : "#9CA3AF"
                      }
                    ]}>
                      {verificationStatus.email ? "Verified" : "Verify"}
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                />
                <TouchableOpacity 
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons 
                    name={showPassword ? "eye-outline" : "eye-off-outline"} 
                    size={20} 
                    color="#666" 
                  />
                </TouchableOpacity>
              </View>

              {authType === 'signin' && (
                <TouchableOpacity style={styles.forgotPassword}>
                  <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                </TouchableOpacity>
              )}

              {/* Verification Requirements for Signup */}
              {authType === 'signup' && (
                <View style={styles.requirementsContainer}>
                  <Text style={styles.requirementsTitle}>Before you can register:</Text>
                  <View style={styles.requirement}>
                    <Ionicons
                      name={verificationStatus.mobile ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={verificationStatus.mobile ? "#10B981" : "#6B7280"}
                    />
                    <Text style={[
                      styles.requirementText,
                      verificationStatus.mobile && styles.requirementCompleted
                    ]}>
                      Verify your mobile number
                    </Text>
                  </View>
                  <View style={styles.requirement}>
                    <Ionicons
                      name={verificationStatus.email ? "checkmark-circle" : "ellipse-outline"}
                      size={16}
                      color={verificationStatus.email ? "#10B981" : "#6B7280"}
                    />
                    <Text style={[
                      styles.requirementText,
                      verificationStatus.email && styles.requirementCompleted
                    ]}>
                      Verify your email address
                    </Text>
                  </View>
                </View>
              )}

              <TouchableOpacity
                style={[
                  styles.submitButton,
                  loading && styles.submitButtonDisabled
                ]}
                onPress={authType === 'signin' ? handleSignIn : handleSignUp}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#4A90E2', '#357ABD']}
                  style={styles.submitGradient}
                >
                  {loading ? (
                    <View style={styles.loadingContainer}>
                      <ActivityIndicator color="#FFFFFF" size="small" />
                      <Text style={styles.loadingText}>{loadingMessage}</Text>
                    </View>
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {authType === 'signin' ? 'Sign In' : 'Create Account'}
                    </Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Google Sign-In Section */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>OR</Text>
                <View style={styles.dividerLine} />
              </View>

              <SimpleGoogleButton />

              <View style={styles.switchContainer}>
                <Text style={styles.switchText}>
                  {authType === 'signin'
                    ? "Don't have an account? "
                    : "Already have an account? "
                  }
                </Text>
                <TouchableOpacity onPress={toggleAuthType}>
                  <Text style={styles.switchLink}>
                    {authType === 'signin' ? 'Sign Up' : 'Sign In'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Animated.View>
          </ScrollView>
        </LinearGradient>
      </KeyboardAvoidingView>

      {/* Mobile OTP Verification Modal */}
      {showMobileModal && (
        <MobileOTPModal
          visible={showMobileModal}
          phoneNumber={phone}
          onClose={() => setShowMobileModal(false)}
          onVerificationSuccess={() => handleVerificationSuccess('mobile')}
        />
      )}

      {/* Email OTP Verification Modal */}
      {showEmailModal && (
        <EmailOTPModal
          visible={showEmailModal}
          email={email}
          onClose={() => setShowEmailModal(false)}
          onVerificationSuccess={() => handleVerificationSuccess('email')}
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
  keyboardView: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  header: {
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(15),
    alignItems: 'center',
    minHeight: verticalScale(130),
  },
  backButton: {
    position: 'absolute',
    left: scale(20),
    top: verticalScale(20),
    padding: scale(8),
    zIndex: 1,
  },
  headerTitle: {
    fontSize: moderateScale(22),
    fontWeight: 'bold',
    color: '#2E5B8A',
    marginTop: verticalScale(20),
    marginBottom: verticalScale(8),
  },
  headerSubtitle: {
    fontSize: moderateScale(14),
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: scale(20),
  },
  formContainer: {
    flex: 1,
    paddingTop: verticalScale(15),
  },
  form: {
    paddingHorizontal: scale(20),
    paddingBottom: verticalScale(30),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: scale(12),
    marginBottom: verticalScale(16),
    paddingHorizontal: scale(16),
    borderWidth: 1,
    borderColor: '#E9ECEF',
    minHeight: verticalScale(55),
    position: 'relative',
  },
  inputIcon: {
    marginRight: scale(12),
  },
  input: {
    flex: 1,
    paddingVertical: verticalScale(16),
    fontSize: moderateScale(16),
    color: '#333',
  },
  inputWithVerification: {
    paddingRight: scale(40), // Make space for verification icon
  },
  eyeIcon: {
    padding: 4,
  },
  verificationButton: {
    position: 'absolute',
    right: scale(12),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: scale(8),
    paddingVertical: scale(4),
    borderRadius: scale(12),
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    zIndex: 1,
  },
  verifyText: {
    fontSize: moderateScale(11),
    fontWeight: '600',
    marginLeft: scale(4),
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#4A90E2',
    fontSize: Math.min(width * 0.035, 13),
  },
  submitButton: {
    borderRadius: scale(12),
    overflow: 'hidden',
    marginBottom: verticalScale(20),
    minHeight: verticalScale(55),
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitGradient: {
    paddingVertical: verticalScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: verticalScale(55),
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: moderateScale(16),
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    color: '#FFFFFF',
    fontSize: moderateScale(14),
    fontWeight: '500',
    marginLeft: scale(8),
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E0E0E0',
  },
  dividerText: {
    marginHorizontal: 15,
    fontSize: 12,
    color: '#999',
    fontWeight: '500',
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 50,
  },
  googleIconContainer: {
    marginRight: 12,
  },
  googleButtonText: {
    fontSize: Math.min(width * 0.04, 15),
    color: '#333',
    fontWeight: '500',
  },
  googleButtonDisabled: {
    opacity: 0.6,
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
  },
  switchText: {
    color: '#666',
    fontSize: Math.min(width * 0.035, 13),
  },
  switchLink: {
    color: '#4A90E2',
    fontSize: Math.min(width * 0.035, 13),
    fontWeight: '600',
  },

  // Verification Styles (now embedded in input fields)
  requirementsContainer: {
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#4A90E2',
  },
  requirementsTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  requirement: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 11,
    color: '#6B7280',
    marginLeft: 8,
  },
  requirementCompleted: {
    color: '#10B981',
    fontWeight: '500',
  },

  // Modal Styles
  modalContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    width: '85%',
    maxWidth: 350,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  modalDescription: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalButton: {
    backgroundColor: '#4A90E2',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  modalButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default EmployeeAuth;
