// Security Configuration
export const SECURITY_CONFIG = {
  // API Security
  api: {
    timeout: 30000, // 30 seconds
    maxRetries: 3,
    rateLimitDelay: 1000, // 1 second between requests
  },

  // Authentication Security
  auth: {
    tokenExpiryBuffer: 5 * 60 * 1000, // 5 minutes before actual expiry
    maxLoginAttempts: 5,
    lockoutDuration: 15 * 60 * 1000, // 15 minutes
    sessionTimeout: 24 * 60 * 60 * 1000, // 24 hours
  },

  // Data Validation
  validation: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedFileTypes: ['image/jpeg', 'image/png', 'application/pdf'],
    maxInputLength: 1000,
    sanitizeInput: true,
  },

  // Storage Security
  storage: {
    encryptSensitiveData: true,
    keyPrefix: 'blueforce_',
    autoCleanup: true,
    maxStorageSize: 50 * 1024 * 1024, // 50MB
  },

  // Network Security
  network: {
    enforceHttps: true,
    validateCertificates: true,
    allowedDomains: [
      'devapi.blueforce.app',
      'api.blueforce.app',
      'dpumbbgcubbcbhruoubp.supabase.co'
    ],
  },

  // Content Security
  content: {
    maxImageSize: 5 * 1024 * 1024, // 5MB
    allowedImageFormats: ['jpeg', 'jpg', 'png'],
    sanitizeHtml: true,
    preventXSS: true,
  },

  // Privacy Settings
  privacy: {
    anonymizeErrors: true,
    logLevel: __DEV__ ? 'debug' : 'error',
    trackingOptOut: false,
  }
};

// Security Headers for API requests
export const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'X-XSS-Protection': '1; mode=block',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};

// Input Sanitization
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  
  return input
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim()
    .substring(0, SECURITY_CONFIG.validation.maxInputLength);
};

// Validate file upload
export const validateFileUpload = (file) => {
  const errors = [];

  if (!file) {
    errors.push('No file provided');
    return { isValid: false, errors };
  }

  if (file.size > SECURITY_CONFIG.validation.maxFileSize) {
    errors.push(`File size exceeds ${SECURITY_CONFIG.validation.maxFileSize / (1024 * 1024)}MB limit`);
  }

  if (!SECURITY_CONFIG.validation.allowedFileTypes.includes(file.type)) {
    errors.push('File type not allowed');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

export default SECURITY_CONFIG;
