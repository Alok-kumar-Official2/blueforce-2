// Central API Services Export
// Import all fixed API services and export them for easy access

export { apiClient } from './apiClient';
export { authAPI } from './authAPI';
export {
    deleteCertification, getProfileData, setTokenExpirationHandler, updatePersonalInfo, updateProfileData, uploadAadhar, uploadCertification, uploadPan, uploadProfilePhoto, uploadResume
} from './profileApi';

// Re-export commonly used functions for backward compatibility
export { sendEmployerLoginOTP, sendEmployerRegistrationOTP, verifyEmployerLoginOTP, verifyEmployerRegistrationOTP } from '../auth/employerAuthService';
export { completeOTPLogin, sendLoginOTP, sendRegistrationOTP, verifyLoginOTP, verifyRegistrationOTP } from '../auth/otpAuthService';

// Configuration
export { API_BASE_URL } from '../../config/api';
export { API_ENDPOINTS } from '../../config/apiEndpoints';

