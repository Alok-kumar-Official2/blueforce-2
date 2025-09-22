/**
 * OTP Authentication Service
 *
 * Handles phone number-based OTP authentication for jobseekers
 * Flow: Phone Number → Send OTP → Verify OTP → Login Success
 */

import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { apiClient } from '../api/apiClient';


/**
 * Send OTP to WhatsApp for jobseeker login
 * @param {string} mobile - Phone number (e.g., "6202235822")
 * @returns {Promise<Object>} Response with otpId and expiration info
 */
export const sendLoginOTP = async (mobile) => {
  try {
    const result = await apiClient.publicPost(API_ENDPOINTS.WORKER_LOGIN, {
      mobile: mobile.trim()
    });
    return result;
  } catch (error) {
    throw error;
  }
};

/**
 * Verify OTP and complete login
 * @param {string} otpId - OTP ID from send-login-otp response
 * @param {string} otp - 6-digit OTP code
 * @param {string} mobile - Phone number
 * @returns {Promise<Object>} Response with token and user data
 */
export const verifyLoginOTP = async (otpId, otp, mobile) => {
  try {
    const result = await apiClient.publicPost(API_ENDPOINTS.WORKER_LOGIN_VERIFY, {
      otpId: otpId.trim(),
      otp: otp.trim(),
      mobile: mobile.trim()
    });

    return result;
  } catch (error) {
    throw error;
  }
};

/**
 * Complete OTP login flow
 * This function handles the entire OTP verification and token storage
 * @param {string} otpId - OTP ID from send-login-otp response
 * @param {string} otp - 6-digit OTP code
 * @param {string} mobile - Phone number
 * @returns {Promise<Object>} User data and authentication status
 */
export const completeOTPLogin = async (otpId, otp, mobile) => {
  try {
    const result = await verifyLoginOTP(otpId, otp, mobile);

    if (result.success && result.token) {
     
      return {
        success: true,
        token: result.token,
        user: result.user,
        message: result.message,
        isNewUser: result.user?.is_new_user || false
      };
    } else {
      throw new Error(result.message || 'Login verification failed');
    }
  } catch (error) {
    // console.error('Complete OTP Login Error:', error);
    throw error;
  }
};

/**
 * Send OTP for jobseeker registration
 * @param {string} name - Full name of the jobseeker
 * @param {string} email - Email address
 * @param {string} phone - Phone number (e.g., "6202235823")
 * @returns {Promise<Object>} Response with otpId and expiration info
 */
export const sendRegistrationOTP = async (name, email, phone) => {
  try {
    const result = await apiClient.publicPost(API_ENDPOINTS.WORKER_REGISTER, {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim()
    });
    return result;
  } catch (error) {
    console.error('Send Registration OTP Error:', error);
    throw error;
  }
};

/**
 * Verify OTP and complete jobseeker registration
 * @param {string} otpId - OTP ID from send-registration-otp response
 * @param {string} otp - 6-digit OTP code
 * @param {string} email - Email address
 * @param {string} phone - Phone number
 * @param {string} name - Full name
 * @returns {Promise<Object>} Response with token and user data
 */
export const verifyRegistrationOTP = async (otpId, otp, email, phone, name) => {
  try {
    const result = await apiClient.publicPost(API_ENDPOINTS.WORKER_REGISTER_VERIFY, {
      otpId: otpId.trim(),
      otp: otp.trim(),
      email: email.trim(),
      phone: phone.trim(),
      name: name.trim()
    });
    return result;
  } catch (error) {
    console.error('Verify Registration OTP Error:', error);
    throw error;
  }
};

/**
 * Complete jobseeker registration flow
 * This function handles the entire registration OTP verification and token storage
 * @param {string} otpId - OTP ID from send-registration-otp response
 * @param {string} otp - 6-digit OTP code
 * @param {string} email - Email address
 * @param {string} phone - Phone number
 * @param {string} name - Full name
 * @returns {Promise<Object>} User data and authentication status
 */
export const completeRegistration = async (otpId, otp, email, phone, name) => {
  try {
    const result = await verifyRegistrationOTP(otpId, otp, email, phone, name);

    if (result.success && result.token) {
      return {
        success: true,
        token: result.token,
        user: result.user,
        message: result.message,
        isNewUser: result.user?.is_new_user || true
      };
    } else {
      throw new Error(result.message || 'Registration verification failed');
    }
  } catch (error) {
    // console.error('Complete Registration Error:', error);
    throw error;
  }
};

// Individual exports are used, no need for default export
