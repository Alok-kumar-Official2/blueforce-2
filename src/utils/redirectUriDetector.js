// Redirect URI Detector - Shows exact URIs your app is using
import { makeRedirectUri } from 'expo-auth-session';
import { Platform } from 'react-native';

/**
 * Detect and display all possible redirect URIs for your app
 */
export const detectRedirectUris = () => {
  const results = {
    platform: Platform.OS,
    timestamp: new Date().toISOString(),
    redirectUris: {},
  };

  try {
    // Method 1: Default redirect URI
    const defaultUri = makeRedirectUri();
    results.redirectUris.default = defaultUri;

    // Method 2: With custom scheme
    const customSchemeUri = makeRedirectUri({
      scheme: 'com.blueforce.app',
    });
    results.redirectUris.customScheme = customSchemeUri;

    // Method 3: With proxy disabled
    const noProxyUri = makeRedirectUri({
      useProxy: false,
    });
    results.redirectUris.noProxy = noProxyUri;

    // Method 4: With custom scheme and no proxy
    const customNoProxyUri = makeRedirectUri({
      scheme: 'com.blueforce.app',
      useProxy: false,
    });
    results.redirectUris.customNoProxy = customNoProxyUri;

    // Method 5: Web-specific
    if (Platform.OS === 'web') {
      results.redirectUris.webLocalhost = 'http://localhost:8081';
      results.redirectUris.web127 = 'http://127.0.0.1:8081';
    }

    // Method 6: Expo Go specific
    results.redirectUris.expoGo = 'exp://192.168.1.8:8081';
    results.redirectUris.expoGoLocalhost = 'exp://localhost:8081';

  } catch (error) {
    results.error = error.message;
  }

  return results;
};

/**
 * Log all redirect URIs to console
 */
export const logRedirectUris = () => {
  const results = detectRedirectUris();
  
  console.log('🔍 REDIRECT URI DETECTION RESULTS');
  console.log('================================');
  console.log(`Platform: ${results.platform}`);
  console.log(`Time: ${results.timestamp}`);
  console.log('');
  
  if (results.error) {
    console.log('❌ Error:', results.error);
    return results;
  }

  console.log('📋 DETECTED REDIRECT URIs:');
  console.log('');
  
  Object.entries(results.redirectUris).forEach(([method, uri]) => {
    console.log(`  ${method.padEnd(15)}: ${uri}`);
  });

  console.log('');
  console.log('🔧 ADD THESE TO GOOGLE CLOUD CONSOLE:');
  console.log('=====================================');
  
  // Get unique URIs
  const uniqueUris = [...new Set(Object.values(results.redirectUris))];
  uniqueUris.forEach((uri, index) => {
    console.log(`${index + 1}. ${uri}`);
  });

  console.log('');
  console.log('📝 INSTRUCTIONS:');
  console.log('1. Go to Google Cloud Console');
  console.log('2. Navigate to APIs & Services → Credentials');
  console.log('3. Edit your OAuth 2.0 Client ID');
  console.log('4. Add ALL the URIs listed above to "Authorized redirect URIs"');
  console.log('5. Click SAVE');

  return results;
};

/**
 * Get the current redirect URI being used by the app
 */
export const getCurrentRedirectUri = () => {
  try {
    // This is what the improved OAuth service uses
    if (Platform.OS === 'web') {
      return 'http://localhost:8081';
    } else {
      return makeRedirectUri({
        scheme: 'com.blueforce.app',
        useProxy: false,
      });
    }
  } catch (error) {
    console.error('Error getting current redirect URI:', error);
    return null;
  }
};

/**
 * Test if a redirect URI is properly formatted
 */
export const validateRedirectUri = (uri) => {
  const validPatterns = [
    /^https?:\/\/localhost:\d+$/,           // http://localhost:8082
    /^https?:\/\/127\.0\.0\.1:\d+$/,        // http://127.0.0.1:8082
    /^exp:\/\/[\d\.]+:\d+$/,                // exp://192.168.1.8:8082
    /^exp:\/\/localhost:\d+$/,              // exp://localhost:8082
    /^[a-z][a-z0-9+.-]*:\/\/.*$/,          // custom scheme://anything
  ];

  const isValid = validPatterns.some(pattern => pattern.test(uri));
  
  return {
    uri,
    isValid,
    type: getUriType(uri),
  };
};

const getUriType = (uri) => {
  if (uri.startsWith('http://localhost')) return 'Web Localhost';
  if (uri.startsWith('http://127.0.0.1')) return 'Web 127.0.0.1';
  if (uri.startsWith('https://')) return 'HTTPS Web';
  if (uri.startsWith('exp://')) return 'Expo Go';
  if (uri.includes('://')) return 'Custom Scheme';
  return 'Unknown';
};
