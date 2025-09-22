import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { apiClient } from '../api/apiClient';

/**
 * Employer Authentication Service
 * 
 * Handles all employer-specific authentication operations:
 * - Login OTP (send & verify)
 * - Registration OTP (send & verify)
 */

// Send Login OTP for Employer
export const sendEmployerLoginOTP = async (mobile) => {
  try {
    console.log('📱 Sending employer login OTP for mobile:', mobile);
    const data = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_LOGIN, {
      mobile: mobile
    });

    console.log('✅ Employer login OTP sent successfully:', data);
    return {
      success: true,
      otpId: data.otpId,
      phone: data.phone,
      expiresAt: data.expiresAt,
      message: data.message,
      otpInfo: data.otpInfo
    };
  } catch (error) {
    console.error('Send Employer Login OTP Error:', error);
    
    // Provide more specific error messages
    if (error.message?.includes('User not found') || error.message?.includes('not registered')) {
      throw new Error('This phone number is not registered as an employer. Please check the number or register first.');
    } else if (error.message?.includes('blocked') || error.message?.includes('suspended')) {
      throw new Error('Your account has been blocked. Please contact support.');
    } else if (error.message?.includes('rate limit') || error.message?.includes('too many')) {
      throw new Error('Too many OTP requests. Please wait before trying again.');
    } else {
      throw new Error(error.message || 'Failed to send OTP. Please try again.');
    }
  }
};

// Verify Login OTP for Employer
export const verifyEmployerLoginOTP = async (otpId, otp, mobile) => {
  try {
    console.log('🔓 Verifying employer login OTP:', { otpId, otp: '****', mobile });
    const data = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_LOGIN_VERIFY, {
      otpId: otpId,
      otp: otp,
      mobile: mobile
    });

    console.log('✅ Employer login OTP verified successfully');
    return {
      success: true,
      token: data.token,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        phone: data.user.phone,
        role: data.user.role,
        userType: 'employer'
      },
      message: data.message
    };
  } catch (error) {
    console.error('Verify Employer Login OTP Error:', error);
    
    // Provide more specific error messages
    if (error.message?.includes('invalid') || error.message?.includes('incorrect')) {
      throw new Error('Invalid OTP. Please check and try again.');
    } else if (error.message?.includes('expired')) {
      throw new Error('OTP has expired. Please request a new one.');
    } else {
      throw new Error(error.message || 'Failed to verify OTP. Please try again.');
    }
  }
};

// Send Registration OTP for Employer
export const sendEmployerRegistrationOTP = async (name, email, phone, organization) => {
  try {
    const data = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_REGISTER, {
      name: name,
      email: email,
      phone: phone,
      organization: {
        name: organization.name,
        industry_code: organization.industry,
        size: organization.organizationSize,
        city: organization.city,
        state: organization.state,
        is_agency: false // Default to false, can be made configurable later
      }
    });

    return {
      success: true,
      otpId: data.otpId,
      phone: data.phone,
      expiresAt: data.expiresAt,
      message: data.message,
      otpInfo: data.otpInfo
    };
  } catch (error) {
    console.error('Send Employer Registration OTP Error:', error);
    throw new Error(error.message || 'Network error occurred');
  }
};

// Verify Registration OTP for Employer
export const verifyEmployerRegistrationOTP = async (otpId, otp, name, email, phone, organization) => {
  try {
    const data = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_REGISTER_VERIFY, {
      otpId: otpId,
      otp: otp,
      email: email,
      phone: phone,
      name: name,
      organization: {
        name: organization.name,
        industry_code: organization.industry,
        size: organization.organizationSize,
        city: organization.city,
        state: organization.state,
        is_agency: false // Default to false, can be made configurable later
      }
    });

    return {
      success: true,
      token: data.token,
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.name,
        phone: data.user.phone,
        role: data.user.role,
        is_new_user: data.user.is_new_user,
        is_phone_verified: data.user.is_phone_verified
      },
      organization: data.organization,
      auth_method: data.auth_method,
      message: data.message
    };
  } catch (error) {
    console.error('Verify Employer Registration OTP Error:', error);
    throw new Error(error.message || 'Network error occurred');
  }
};

/**
 * Helper function to format organization data for API calls
 */
export const formatOrganizationData = (formData) => {
  return {
    name: formData.organizationName,
    industry: formData.industry,
    organizationSize: parseInt(formData.organizationSize) || 1, // Convert to number, default to 1
    city: formData.city,
    state: formData.state
  };
};

/**
 * Helper function to validate employer form data
 */
export const validateEmployerFormData = (formData) => {
  const errors = [];

  if (!formData.firstName?.trim()) {
    errors.push('First name is required');
  }
  if (!formData.lastName?.trim()) {
    errors.push('Last name is required');
  }
  if (!formData.email?.trim()) {
    errors.push('Email is required');
  }
  if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) {
    errors.push('Please enter a valid email address');
  }
  if (!formData.phone?.trim() || formData.phone.length !== 10) {
    errors.push('Please enter a valid 10-digit phone number');
  }
  if (!formData.organizationName?.trim()) {
    errors.push('Organization name is required');
  }
  if (!formData.industry?.trim()) {
    errors.push('Industry is required');
  }
  if (!formData.city?.trim()) {
    errors.push('City is required');
  }
  if (!formData.state?.trim()) {
    errors.push('State is required');
  }
  if (!formData.organizationSize?.trim()) {
    errors.push('Organization size is required');
  } else if (isNaN(parseInt(formData.organizationSize)) || parseInt(formData.organizationSize) < 1) {
    errors.push('Organization size must be a valid number greater than 0');
  }

  return errors;
};
