import { Ionicons } from '@expo/vector-icons';
import { useRouter } from "expo-router";
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, Keyboard, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, TouchableWithoutFeedback, View } from 'react-native';
import GoogleSignInButton from '../src/components/common/GoogleSignInButton';
import RoleToggle from '../src/components/common/RoleToggle';
import GoogleOAuthTestButton from '../src/components/test/GoogleOAuthTestButton';
import { useAuth } from '../src/contexts/AuthContext';
import TokenExtractor from '../src/components/test/TokenExtractor';

const { width } = Dimensions.get('window');

const LandingScreen = () => {
  const [role, setRole] = useState('Employee');
  const [authMethod, setAuthMethod] = useState('email');
  const [authType, setAuthType] = useState('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setMobile] = useState('');

  // Employer-specific fields
  const [organizationName, setOrganizationName] = useState('');
  const [legalName, setLegalName] = useState('');
  const [industry, setIndustry] = useState('');
  const [companySize, setCompanySize] = useState('');
  const [website, setWebsite] = useState('');
  const [address, setAddress] = useState('');
  const [isAgency, setIsAgency] = useState(false);
  const [description, setDescription] = useState('');


  const router = useRouter();

  const { token, loading, userType, login, signup, employerLogin, employerSignup, googleSignIn } = useAuth();

   useEffect(() => {
    if (!loading) {
      if (token) {
        // Navigate based on userType set during login
        if (userType === 'employer') {
          router.push('/employer/Home'); // Navigate to employer dashboard
        } else {
          router.push('/(tabs)/Home'); // Navigate to employee dashboard
        }
      }
    }
  }, [token, loading, userType]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="blue" />
        <Text>Checking authentication...</Text>
      </View>
    );
  }

  const handleGoogleSignIn = async () => {
    try {
      await googleSignIn();
      // Navigation will be handled automatically by the useEffect based on userType
    } catch (error) {
      alert(error.message || 'Google Sign-In failed. Please try again.');
    }
  };

  const handleSignIn = async () => {
    try {
      // Validate input fields
      if (!email.trim()) {
        alert('Please enter your email address');
        return;
      }

      if (!password.trim()) {
        alert('Please enter your password');
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        alert('Please enter a valid email address');
        return;
      }

      // Use appropriate login function based on role
      if (role === 'Employer') {
        const response = await employerLogin({ email: email.trim(), password: password.trim() });

        // Only navigate if login was successful
        if (response && response.token) {
          router.push('/employer/Home');
        } else {
          throw new Error('Employer login failed - no token received');
        }
      } else {
        const response = await login({ email: email.trim(), password: password.trim() });

        // Only navigate if login was successful
        if (response && response.token) {
          router.push('/(tabs)/Home');
        } else {
          throw new Error('Employee login failed - no token received');
        }
      }
    } catch (err) {
      // Show the backend error message
      const errorMessage = err.message || 'Sign in failed';
      alert(errorMessage);
    }
  };

  const handleSignUp = async () => {
    try {
      // Validate common fields
      if (!name.trim()) {
        alert('Please enter your name');
        return;
      }

      if (!phone.trim()) {
        alert('Please enter your phone number');
        return;
      }

      if (!email.trim()) {
        alert('Please enter your email address');
        return;
      }

      if (!password.trim()) {
        alert('Please enter your password');
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email.trim())) {
        alert('Please enter a valid email address');
        return;
      }

      // Basic password validation
      if (password.trim().length < 6) {
        alert('Password must be at least 6 characters long');
        return;
      }

      if (role === 'Employer') {
        // Validate employer-specific fields
        if (!organizationName.trim()) {
          alert('Please enter your organization name');
          return;
        }

        if (!legalName.trim()) {
          alert('Please enter your organization legal name');
          return;
        }

        if (!industry.trim()) {
          alert('Please enter your industry');
          return;
        }

        if (!companySize.trim()) {
          alert('Please enter your company size');
          return;
        }

        if (!address.trim()) {
          alert('Please enter your company address');
          return;
        }

        // Prepare employer registration data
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

        // If signup is successful and returns a token, navigate to employer dashboard
        if (response && response.token) {
          router.push('/employer/Home');
          return; // Exit early to avoid showing the alert and switching to signin
        }
      } else {
        // Employee registration
        const response = await signup({
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          password: password.trim(),
          role
        });

        // If signup is successful and returns a token, navigate to employee dashboard
        if (response && response.token) {
          router.push('/(tabs)/Home');
          return; // Exit early to avoid showing the alert and switching to signin
        }
      }

      // Only show this message if signup didn't return a token (email confirmation required)
      alert('Registration successful! Please check your email for confirmation link.');
      setAuthType('signin');
    } catch (err) {
      alert(err.message || 'Sign up failed');
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: '#fff' }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
          overScrollMode="never"
        >
          <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
              <Ionicons name="shield-checkmark" size={Math.min(Math.max(width * 0.1, 40), 60)} color="#2b6cb0" />
              <Text style={styles.appName}>Blueforce.app</Text>
              <Text style={styles.tagline}>Connect talent with opportunity</Text>
            </View>

            {/* Role Toggle (Employee / Employer) */}
            <RoleToggle onSelect={setRole} />

            {/* Google Sign-In */}
            <GoogleSignInButton onSuccess={handleGoogleSignIn} />

            {/* Google OAuth Test Component (Development Only) */}
            {__DEV__ && <GoogleOAuthTestButton />}

            {/* Token Extractor for Backend Testing (Development Only) */}
            {__DEV__ && <TokenExtractor />}

            <Text style={styles.orText}>OR CONTINUE WITH</Text>

            {/* Auth Method Switch (Email / Phone OTP) */}
            <View style={styles.authMethodToggle}>
              <TouchableOpacity
                style={[
                  styles.authMethodButton,
                  authMethod === 'email' ? styles.activeTab : styles.inactiveTab,
                ]}
                onPress={() => setAuthMethod('email')}
              >
                <Ionicons
                  name="mail"
                  size={Math.min(Math.max(width * 0.035, 16), 20)}
                  color={authMethod === 'email' ? '#fff' : '#2b6cb0'}
                />
                <Text
                  style={[
                    styles.authMethodText,
                    authMethod === 'email' ? styles.activeText : styles.inactiveText,
                  ]}
                >
                  Email
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.authMethodButton,
                  authMethod === 'phone' ? styles.activeTab : styles.inactiveTab,
                ]}
                onPress={() => setAuthMethod('phone')}
              >
                <Ionicons
                  name="call"
                  size={Math.min(Math.max(width * 0.035, 16), 20)}
                  color={authMethod === 'phone' ? '#fff' : '#2b6cb0'}
                />
                <Text
                  style={[
                    styles.authMethodText,
                    authMethod === 'phone' ? styles.activeText : styles.inactiveText,
                  ]}
                >
                  Phone OTP
                </Text>
              </TouchableOpacity>
            </View>

            {/* Sign In / Sign Up Switch */}
            <View style={styles.authTypeToggle}>
              <TouchableOpacity
                style={[
                  styles.authTypeButton,
                  authType === 'signin' ? styles.activeTab : styles.inactiveTab,
                ]}
                onPress={() => setAuthType('signin')}
              >
                <Text
                  style={[
                    styles.authTypeText,
                    authType === 'signin' ? styles.activeText : styles.inactiveText,
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.authTypeButton,
                  authType === 'signup' ? styles.activeTab : styles.inactiveTab,
                ]}
                onPress={() => setAuthType('signup')}
              >
                <Text
                  style={[
                    styles.authTypeText,
                    authType === 'signup' ? styles.activeText : styles.inactiveText,
                  ]}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {/* Auth Form (Email / Phone OTP) */}
            {authMethod === 'email' && (
              <>
                {/* Sign Up Form */}
                {authType === 'signup' && (
                  <>
                    {/* Common fields for both Employee and Employer */}
                    <TextInput
                      placeholder="Enter your name"
                      value={name}
                      onChangeText={setName}
                      style={styles.input}
                    />
                    <TextInput
                      placeholder="Enter your mobile number"
                      value={phone}
                      onChangeText={setMobile}
                      style={styles.input}
                      keyboardType="phone-pad"
                    />

                    {/* Employer-specific fields */}
                    {role === 'Employer' && (
                      <>
                        <TextInput
                          placeholder="Organization Name"
                          value={organizationName}
                          onChangeText={setOrganizationName}
                          style={styles.input}
                        />
                        <TextInput
                          placeholder="Legal Name"
                          value={legalName}
                          onChangeText={setLegalName}
                          style={styles.input}
                        />
                        <TextInput
                          placeholder="Industry (e.g., Technology)"
                          value={industry}
                          onChangeText={setIndustry}
                          style={styles.input}
                        />
                        <TextInput
                          placeholder="Company Size (number of employees)"
                          value={companySize}
                          onChangeText={setCompanySize}
                          style={styles.input}
                          keyboardType="numeric"
                        />
                        <TextInput
                          placeholder="Website (optional)"
                          value={website}
                          onChangeText={setWebsite}
                          style={styles.input}
                          keyboardType="url"
                          autoCapitalize="none"
                        />
                        <TextInput
                          placeholder="Company Address"
                          value={address}
                          onChangeText={setAddress}
                          style={styles.input}
                          multiline
                        />
                        <TextInput
                          placeholder="Company Description (optional)"
                          value={description}
                          onChangeText={setDescription}
                          style={styles.input}
                          multiline
                        />
                      </>
                    )}
                  </>
                )}

                {/* Common fields for both Sign In and Sign Up */}
                <TextInput
                  placeholder="Enter your email"
                  value={email}
                  onChangeText={setEmail}
                  style={styles.input}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <TextInput
                  placeholder="Enter your password"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  style={styles.input}
                />
              </>
            )}

            {/* Submit Button (Sign In / Sign Up) */}
            <TouchableOpacity
              style={[styles.signInButton, loading && { opacity: 0.7 }]}
              onPress={authType === 'signin' ? handleSignIn : handleSignUp}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.signInButtonText}>
                  {authType === 'signin' ? 'Sign In' : 'Sign Up'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default LandingScreen;

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    backgroundColor: '#fff',
    paddingVertical: Math.max(width * 0.03, 12),
    minHeight: Dimensions.get('window').height,
  },
  container: {
    paddingTop: Math.max(width * 0.08, 32),
    paddingHorizontal: Math.max(width * 0.04, 16),
    paddingBottom: Math.max(width * 0.04, 16),
    flex: 1,
    backgroundColor: '#fff',
    maxWidth: 400, // Max width for larger screens
    alignSelf: 'center',
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: Math.max(width * 0.03, 12),
  },
  appName: {
    fontSize: Math.min(Math.max(width * 0.06, 20), 28),
    fontWeight: 'bold',
    color: '#2b6cb0',
    marginTop: Math.max(width * 0.015, 6),
  },
  tagline: {
    color: '#666',
    fontSize: Math.min(Math.max(width * 0.035, 14), 18),
    marginTop: Math.max(width * 0.008, 3),
    textAlign: 'center',
  },

  orText: {
    textAlign: 'center',
    color: '#888',
    marginVertical: Math.max(width * 0.03, 12),
    fontSize: Math.min(Math.max(width * 0.035, 14), 16),
    fontWeight: '500',
  },
  authMethodToggle: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginVertical: Math.max(width * 0.025, 10),
    gap: Math.max(width * 0.02, 8),
  },
  authMethodButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Math.max(width * 0.025, 10),
    paddingHorizontal: Math.max(width * 0.04, 16),
    borderRadius: 10,
    minWidth: Math.max(width * 0.3, 120),
    minHeight: 44, // Minimum touch target
  },
  authMethodText: {
    marginLeft: Math.max(width * 0.01, 4),
    fontSize: Math.min(Math.max(width * 0.035, 14), 16),
    fontWeight: '600',
  },
  authTypeToggle: {
    flexDirection: 'row',
    backgroundColor: '#f1f1f1',
    borderRadius: 10,
    marginVertical: Math.max(width * 0.02, 8),
    padding: 3,
  },
  authTypeButton: {
    flex: 1,
    paddingVertical: Math.max(width * 0.025, 10),
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 44, // Minimum touch target
  },
  authTypeText: {
    fontSize: Math.min(Math.max(width * 0.035, 14), 16),
    fontWeight: '600',
  },
  activeTab: {
    backgroundColor: '#2b6cb0',
  },
  inactiveTab: {
    backgroundColor: '#f1f1f1',
  },
  activeText: {
    color: '#fff',
  },
  inactiveText: {
    color: '#2b6cb0',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    paddingVertical: Math.max(width * 0.025, 12),
    paddingHorizontal: Math.max(width * 0.03, 12),
    borderRadius: 8,
    marginBottom: Math.max(width * 0.02, 8),
    fontSize: Math.min(Math.max(width * 0.04, 16), 18),
    backgroundColor: '#fff',
    minHeight: 48, // Minimum touch target
  },
  signInButton: {
    backgroundColor: '#2b6cb0',
    paddingVertical: Math.max(width * 0.03, 14),
    paddingHorizontal: Math.max(width * 0.04, 16),
    borderRadius: 10,
    marginTop: Math.max(width * 0.02, 8),
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48, // Proper button height
    shadowColor: '#2b6cb0',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  signInButtonText: {
    textAlign: 'center',
    color: '#fff',
    fontSize: Math.min(Math.max(width * 0.04, 16), 18),
    fontWeight: '600',
  },
});



