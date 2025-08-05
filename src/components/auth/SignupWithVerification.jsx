import React, { useState } from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ScrollView
} from 'react-native';
import { Colors } from '../../../assets/Colors';
import MobileVerificationModal from './MobileVerificationModal';
import EmailVerificationModal from './EmailVerificationModal';
import VerificationStatus from './VerificationStatus';

const SignupWithVerification = ({ userType = 'employee' }) => {
  // Form data
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });

  // Verification states
  const [verificationStatus, setVerificationStatus] = useState({
    mobile: false,
    email: false,
  });

  // Modal states
  const [showMobileModal, setShowMobileModal] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);

  // Validation
  const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const isValidPhone = (phone) => {
    return /^[6-9]\d{9}$/.test(phone);
  };

  const canVerifyMobile = () => {
    return formData.phone && isValidPhone(formData.phone);
  };

  const canVerifyEmail = () => {
    return formData.email && isValidEmail(formData.email);
  };

  const canRegister = () => {
    return (
      formData.name &&
      formData.email &&
      formData.phone &&
      formData.password &&
      formData.confirmPassword &&
      formData.password === formData.confirmPassword &&
      verificationStatus.mobile &&
      verificationStatus.email
    );
  };

  // Handlers
  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Reset verification if phone/email changes
    if (field === 'phone' && verificationStatus.mobile) {
      setVerificationStatus(prev => ({ ...prev, mobile: false }));
    }
    if (field === 'email' && verificationStatus.email) {
      setVerificationStatus(prev => ({ ...prev, email: false }));
    }
  };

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

  const handleRegister = () => {
    if (!canRegister()) {
      Alert.alert('Incomplete', 'Please verify both mobile and email before registering');
      return;
    }

    // TODO: Implement actual registration
    Alert.alert('Success', 'Registration completed successfully!');
    console.log('Registration data:', {
      ...formData,
      verificationStatus,
      userType
    });
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.form}>
        {/* Name Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Enter your full name"
            autoCapitalize="words"
          />
        </View>

        {/* Email Input with Verification */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          
          {formData.email && (
            <VerificationStatus
              type="email"
              value={formData.email}
              isVerified={verificationStatus.email}
              onVerifyPress={handleEmailVerify}
              disabled={!canVerifyEmail()}
            />
          )}
        </View>

        {/* Phone Input with Verification */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Mobile Number</Text>
          <TextInput
            style={styles.input}
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            placeholder="Enter 10-digit mobile number"
            keyboardType="phone-pad"
            maxLength={10}
          />
          
          {formData.phone && (
            <VerificationStatus
              type="mobile"
              value={formData.phone}
              isVerified={verificationStatus.mobile}
              onVerifyPress={handleMobileVerify}
              disabled={!canVerifyMobile()}
            />
          )}
        </View>

        {/* Password Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            placeholder="Enter password"
            secureTextEntry
          />
        </View>

        {/* Confirm Password Input */}
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Confirm Password</Text>
          <TextInput
            style={styles.input}
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            placeholder="Confirm password"
            secureTextEntry
          />
        </View>

        {/* Verification Requirements */}
        <View style={styles.requirementsContainer}>
          <Text style={styles.requirementsTitle}>Before you can register:</Text>
          <View style={styles.requirement}>
            <Text style={[
              styles.requirementText,
              verificationStatus.mobile && styles.requirementCompleted
            ]}>
              ✓ Verify your mobile number
            </Text>
          </View>
          <View style={styles.requirement}>
            <Text style={[
              styles.requirementText,
              verificationStatus.email && styles.requirementCompleted
            ]}>
              ✓ Verify your email address
            </Text>
          </View>
        </View>

        {/* Register Button */}
        <TouchableOpacity
          style={[
            styles.registerButton,
            !canRegister() && styles.registerButtonDisabled
          ]}
          onPress={handleRegister}
          disabled={!canRegister()}
        >
          <Text style={[
            styles.registerButtonText,
            !canRegister() && styles.registerButtonTextDisabled
          ]}>
            Create Account
          </Text>
        </TouchableOpacity>
      </View>

      {/* Verification Modals */}
      <MobileVerificationModal
        visible={showMobileModal}
        phoneNumber={formData.phone}
        userType={userType}
        onClose={() => setShowMobileModal(false)}
        onVerificationSuccess={handleVerificationSuccess}
      />

      <EmailVerificationModal
        visible={showEmailModal}
        email={formData.email}
        userType={userType}
        onClose={() => setShowEmailModal(false)}
        onVerificationSuccess={handleVerificationSuccess}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  requirementsContainer: {
    backgroundColor: '#F0F9FF',
    borderRadius: 8,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: Colors.PRIMARY,
  },
  requirementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  requirement: {
    marginBottom: 4,
  },
  requirementText: {
    fontSize: 14,
    color: '#6B7280',
  },
  requirementCompleted: {
    color: '#10B981',
    fontWeight: '500',
  },
  registerButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  registerButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  registerButtonTextDisabled: {
    color: '#E5E7EB',
  },
});

export default SignupWithVerification;
