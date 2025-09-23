/**
 * Token Expiration Test Utility
 * Use this to test token expiration handling
 */

import { Alert } from 'react-native';

export const simulateTokenExpiration = (authContext) => {
  console.log('🧪 Simulating token expiration...');
  
  // Simulate the token expiration scenario
  setTimeout(() => {
    Alert.alert(
      'Test Token Expiration',
      'This will simulate a token expiration. The app should redirect to login.',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Simulate',
          onPress: () => {
            // Call the token expiration handler
            if (authContext && authContext.handleTokenExpiration) {
              authContext.handleTokenExpiration();
            } else {
              console.error('Auth context or handleTokenExpiration not available');
            }
          }
        }
      ]
    );
  }, 1000);
};

export const testTokenExpirationFlow = () => {
  console.log('🧪 Testing token expiration flow...');
  
  // This simulates what happens when an API call returns 401/403
  const mockApiError = new Error('Session expired. Please login again.');
  mockApiError.code = 'TOKEN_EXPIRED';
  
  return mockApiError;
};

export default {
  simulateTokenExpiration,
  testTokenExpirationFlow
};
