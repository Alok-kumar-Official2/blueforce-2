// Error handling utility functions
import { ERROR_MESSAGES } from './constants';

export class AppError extends Error {
  constructor(message, code = 'UNKNOWN_ERROR', statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export const handleApiError = (error) => {
  console.error('API Error:', error);
  
  if (!error.response) {
    return new AppError(ERROR_MESSAGES.NETWORK_ERROR, 'NETWORK_ERROR', 0);
  }
  
  const { status, statusText } = error.response;
  
  switch (status) {
    case 400:
      return new AppError(ERROR_MESSAGES.VALIDATION_ERROR, 'VALIDATION_ERROR', 400);
    case 401:
      return new AppError(ERROR_MESSAGES.UNAUTHORIZED, 'UNAUTHORIZED', 401);
    case 403:
      return new AppError(ERROR_MESSAGES.UNAUTHORIZED, 'FORBIDDEN', 403);
    case 404:
      return new AppError('Resource not found', 'NOT_FOUND', 404);
    case 500:
    case 502:
    case 503:
    case 504:
      return new AppError(ERROR_MESSAGES.SERVER_ERROR, 'SERVER_ERROR', status);
    default:
      return new AppError(statusText || ERROR_MESSAGES.UNKNOWN_ERROR, 'UNKNOWN_ERROR', status);
  }
};

export const handleAsyncError = (asyncFn) => {
  return async (...args) => {
    try {
      return await asyncFn(...args);
    } catch (error) {
      const appError = handleApiError(error);
      throw appError;
    }
  };
};

export const logError = (error, context = '') => {
  const timestamp = new Date().toISOString();
  const errorInfo = {
    timestamp,
    context,
    message: error.message,
    stack: error.stack,
    code: error.code || 'UNKNOWN',
    statusCode: error.statusCode || 500,
  };
  
  console.error('Error Log:', errorInfo);
  
  // In production, you might want to send this to a logging service
  // Example: sendToLoggingService(errorInfo);
  
  return errorInfo;
};

export const showUserFriendlyError = (error) => {
  if (error instanceof AppError) {
    return error.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return ERROR_MESSAGES.UNKNOWN_ERROR;
};

export default {
  AppError,
  handleApiError,
  handleAsyncError,
  logError,
  showUserFriendlyError,
};
