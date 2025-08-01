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
import IndustryDropdown from '../common/IndustryDropdown';
const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const EmployerAuth = ({ onBack }) => {
  const insets = useSafeAreaInsets();
  const [authType, setAuthType] = useState('signin'); // 'signin' or 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [isAgency, setIsAgency] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const { employerLogin, employerSignup } = useAuth();
  const router = useRouter();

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

  const handleSignIn = async () => {
    try {
      setLoading(true);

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

      const response = await employerLogin({ 
        email: email.trim(), 
        password: password.trim() 
      });

      if (response && response.token) {
        router.push('/employer/Home');
      } else {
        throw new Error('Employer login failed - no token received');
      }
    } catch (err) {
      Alert.alert('Login Failed', err.message || 'Sign in failed');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    try {
      setLoading(true);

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

      if (!organizationName.trim()) {
        Alert.alert('Error', 'Please enter your organization name');
        return;
      }

      if (!legalName.trim()) {
        Alert.alert('Error', 'Please enter the legal name');
        return;
      }

      if (!industry.trim()) {
        Alert.alert('Error', 'Please enter your industry');
        return;
      }

      if (!companySize.trim()) {
        Alert.alert('Error', 'Please enter company size');
        return;
      }

      if (!address.trim()) {
        Alert.alert('Error', 'Please enter your address');
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        Alert.alert('Error', 'Please enter a valid email address');
        return;
      }

      const employerData = {
        email: email.trim(),
        password: password.trim(),
        phone: phone.trim(),
        name: name.trim(),
        organization: {
          name: organizationName.trim(),
          legal_name: legalName.trim(),
          industry_label: industry.trim(),
          size: parseInt(companySize.trim()) || 1,
          website: website.trim() || null,
          address: address.trim(),
          is_agency: isAgency,
          description: description.trim() || null
        }
      };

      const response = await employerSignup(employerData);

      if (response && response.token) {
        router.push('/employer/Home');
      } else {
        Alert.alert('Success', 'Registration successful! Please check your email for confirmation link.');
        setAuthType('signin');
      }
    } catch (err) {
      Alert.alert('Registration Failed', err.message || 'Sign up failed');
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthType = () => {
    setAuthType(authType === 'signin' ? 'signup' : 'signin');
    // Clear form when switching
    setEmail('');
    setPassword('');
    setName('');
    setPhone('');
    setOrganizationName('');
    setLegalName('');
    setIndustry('');
    setCompanySize('');
    setWebsite('');
    setAddress('');
    setDescription('');
    setIsAgency(false);
  };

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
              <Ionicons name="arrow-back" size={24} color="#2E5B8A" />
            </TouchableOpacity>
            
            <AnimatedLogo size="small" showText={false} />
            
            <Text style={styles.headerTitle}>
              {authType === 'signin' ? 'Employer Portal' : 'Join as Employer'}
            </Text>
            <Text style={styles.headerSubtitle}>
              {authType === 'signin' 
                ? 'Access your hiring dashboard' 
                : 'Start hiring top talent today'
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
                  <Text style={styles.sectionTitle}>Personal Information</Text>
                  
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
                      style={styles.input}
                      placeholder="Phone Number"
                      value={phone}
                      onChangeText={setPhone}
                      keyboardType="phone-pad"
                    />
                  </View>

                  <Text style={styles.sectionTitle}>Organization Details</Text>
                  
                  <View style={styles.inputContainer}>
                    <Ionicons name="business-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Organization Name"
                      value={organizationName}
                      onChangeText={setOrganizationName}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="document-text-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Legal Name"
                      value={legalName}
                      onChangeText={setLegalName}
                    />
                  </View>

                  <View style={styles.dropdownContainer}>
                    <Ionicons name="layers-outline" size={20} color="#666" style={styles.dropdownIcon} />
                    <IndustryDropdown
                      value={industry}
                      onSelect={setIndustry}
                      placeholder="Select Industry"
                      style={styles.dropdownInput}
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="people-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Company Size (number of employees)"
                      value={companySize}
                      onChangeText={setCompanySize}
                      keyboardType="numeric"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="globe-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Website (optional)"
                      value={website}
                      onChangeText={setWebsite}
                      autoCapitalize="none"
                    />
                  </View>

                  <View style={styles.inputContainer}>
                    <Ionicons name="location-outline" size={20} color="#666" style={styles.inputIcon} />
                    <TextInput
                      style={styles.input}
                      placeholder="Address"
                      value={address}
                      onChangeText={setAddress}
                      multiline
                    />
                  </View>

                  <TouchableOpacity 
                    style={styles.checkboxContainer}
                    onPress={() => setIsAgency(!isAgency)}
                  >
                    <Ionicons 
                      name={isAgency ? "checkbox" : "square-outline"} 
                      size={24} 
                      color="#2E5B8A" 
                    />
                    <Text style={styles.checkboxText}>We are a recruitment agency</Text>
                  </TouchableOpacity>

                  <Text style={styles.sectionTitle}>Account Credentials</Text>
                </>
              )}

              <View style={styles.inputContainer}>
                <Ionicons name="mail-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Email Address"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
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

              <TouchableOpacity
                style={[styles.submitButton, loading && styles.submitButtonDisabled]}
                onPress={authType === 'signin' ? handleSignIn : handleSignUp}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#2E5B8A', '#1E3A5F']}
                  style={styles.submitGradient}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFFFFF" size="small" />
                  ) : (
                    <Text style={styles.submitButtonText}>
                      {authType === 'signin' ? 'Sign In' : 'Create Employer Account'}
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

              <TouchableOpacity style={styles.googleButton} activeOpacity={0.8}>
                <View style={styles.googleIconContainer}>
                  <Ionicons name="logo-google" size={18} color="#4285F4" />
                </View>
                <Text style={styles.googleButtonText}>Continue with Google</Text>
              </TouchableOpacity>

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
  sectionTitle: {
    fontSize: moderateScale(17),
    fontWeight: '600',
    color: '#2E5B8A',
    marginBottom: verticalScale(14),
    marginTop: verticalScale(18),
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: scale(12),
    marginBottom: verticalScale(14),
    paddingHorizontal: scale(16),
    borderWidth: 1,
    borderColor: '#E9ECEF',
    minHeight: verticalScale(55),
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
  dropdownContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(14),
  },
  dropdownIcon: {
    marginRight: scale(12),
    marginLeft: scale(16),
  },
  dropdownInput: {
    flex: 1,
    marginRight: scale(16),
  },
  eyeIcon: {
    padding: 4,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  checkboxText: {
    marginLeft: 12,
    fontSize: Math.min(width * 0.04, 15),
    color: '#333',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#2E5B8A',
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
    color: '#2E5B8A',
    fontSize: Math.min(width * 0.035, 13),
    fontWeight: '600',
  },
});

export default EmployerAuth;
