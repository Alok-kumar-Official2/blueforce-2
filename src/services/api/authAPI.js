/**
 * Authentication API Service
 * Provides a unified interface for all authentication operations
 * Uses the working apiClient.js for actual HTTP requests
 */

import { API_ENDPOINTS } from '../../config/apiEndpoints';
import { apiClient } from './apiClient';

class AuthAPI {
  // Jobseeker Authentication
  async sendJobseekerRegistrationOTP(data) {
    console.log('API Call: sendJobseekerRegistrationOTP', API_ENDPOINTS.WORKER_REGISTER, data);
    const response = await apiClient.publicPost(API_ENDPOINTS.WORKER_REGISTER, data);
    console.log('API Response: sendJobseekerRegistrationOTP', response);
    return response;
  }

  async verifyJobseekerRegistrationOTP(data) {
    console.log('API Call: verifyJobseekerRegistrationOTP', API_ENDPOINTS.WORKER_REGISTER_VERIFY, data);
    const response = await apiClient.publicPost(API_ENDPOINTS.WORKER_REGISTER_VERIFY, data);
    console.log('API Response: verifyJobseekerRegistrationOTP', response);
    return response;
  }

  async sendJobseekerLoginOTP(mobile) {
    const payload = { mobile };
    console.log('🔍 OTP Debug Info:', {
      endpoint: API_ENDPOINTS.WORKER_LOGIN,
      fullURL: `${apiClient.baseURL}${API_ENDPOINTS.WORKER_LOGIN}`,
      payload,
      baseURL: apiClient.baseURL
    });

    try {
      console.log('API Call: sendJobseekerLoginOTP', API_ENDPOINTS.WORKER_LOGIN, payload);
      const response = await apiClient.publicPost(API_ENDPOINTS.WORKER_LOGIN, payload);
      console.log('API Response: sendJobseekerLoginOTP', response);
      return response;
    } catch (error) {
      console.error('🔥 OTP API Error Details:', {
        message: error.message,
        endpoint: API_ENDPOINTS.WORKER_LOGIN,
        payload,
        baseURL: apiClient.baseURL,
        isNetworkError: !error.response
      });
      throw error;
    }
  }

  async verifyJobseekerLoginOTP(otpId, otp, mobile) {
    const payload = { otpId, otp, mobile };
    console.log('API Call: verifyJobseekerLoginOTP', API_ENDPOINTS.WORKER_LOGIN_VERIFY, payload);
    const response = await apiClient.publicPost(API_ENDPOINTS.WORKER_LOGIN_VERIFY, payload);
    console.log('API Response: verifyJobseekerLoginOTP', response);
    return response;
  }

  // Employer Authentication
  async sendEmployerRegistrationOTP(data) {
    const response = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_REGISTER, data);
    return response;
  }

  async verifyEmployerRegistrationOTP(data) {
    const response = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_REGISTER_VERIFY, data);
    return response;
  }

  async sendEmployerLoginOTP(mobile) {
    const response = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_LOGIN, {
      mobile
    });
    return response;
  }

  async verifyEmployerLoginOTP(otpId, otp, mobile) {
    const response = await apiClient.publicPost(API_ENDPOINTS.EMPLOYER_LOGIN_VERIFY, {
      otpId,
      otp,
      mobile
    });
    return response;
  }

  // Generic OTP methods (for backward compatibility)
  async sendOTP(phoneNumber) {
    // This will be used by the auth store for generic OTP sending
    // The actual endpoint will be determined by user type in the store
    await apiClient.publicPost('/otp/send-whatsapp', {
      phoneNumber
    });
  }

  async login(phoneNumber, otp) {
    // Generic login method for backward compatibility
    const response = await apiClient.publicPost(API_ENDPOINTS.WORKER_LOGIN_VERIFY, {
      phoneNumber,
      otp
    });
    return response;
  }

  async register(phoneNumber, otp, userType) {
    // Generic register method for backward compatibility
    const endpoint = userType === 'jobseeker'
      ? API_ENDPOINTS.WORKER_REGISTER_VERIFY
      : API_ENDPOINTS.EMPLOYER_REGISTER_VERIFY;

    const response = await apiClient.publicPost(endpoint, {
      phoneNumber,
      otp,
      userType
    });
    return response;
  }

  // Logout methods
  async logoutJobseeker() {
    const response = await apiClient.post(API_ENDPOINTS.WORKER_LOGOUT);
    return response;
  }

  async logoutEmployer() {
    const response = await apiClient.post(API_ENDPOINTS.EMPLOYER_LOGOUT);
    return response;
  }
}

export const authAPI = new AuthAPI();
export default authAPI;