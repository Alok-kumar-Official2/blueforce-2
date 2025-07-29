import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { signInWithGoogleImproved, testImprovedGoogleOAuthConfig } from '../../services/auth/improvedGoogleAuth';
import { testEnvironmentConfig } from '../../test/googleOAuthTest';

const GoogleOAuthTestButton = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleClearGoogleCache = async () => {
    try {
      // Clear Google's cached login by opening logout URL
      await WebBrowser.openBrowserAsync('https://accounts.google.com/logout');
      Alert.alert(
        '✅ Cache Cleared',
        'Google login cache has been cleared. You can now sign in with a different account.',
        [{ text: 'OK' }]
      );
    } catch (error) {
      Alert.alert(
        '❌ Clear Cache Failed',
        'Failed to clear Google cache. Try manually logging out from Google in your browser.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleShowRedirectUris = () => {
    const redirectResults = logRedirectUris();
    Alert.alert(
      '🔍 Redirect URIs Detected',
      'Check the console for detailed redirect URI information. Add these URIs to your Google Cloud Console OAuth client.',
      [{ text: 'OK' }]
    );
  };

  const handleTestEnvironment = () => {
    const envResult = testEnvironmentConfig();
    const googleResult = testImprovedGoogleOAuthConfig();

    const allGood = envResult.allRequiredPresent && googleResult.hasClientId && googleResult.hasApiBaseUrl;

    if (allGood) {
      Alert.alert(
        '✅ Environment Check Passed',
        'All required environment variables are configured correctly.',
        [{ text: 'OK' }]
      );
    } else {
      const missing = [];
      if (!envResult.allRequiredPresent) missing.push('Basic env vars');
      if (!googleResult.hasClientId) missing.push('Google Client ID');
      if (!googleResult.hasApiBaseUrl) missing.push('API Base URL');

      Alert.alert(
        '❌ Environment Check Failed',
        `Missing: ${missing.join(', ')}. Check the console for details.`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleTestGoogleOAuth = async () => {
    try {
      setIsLoading(true);
      setTestResult(null);

      console.log('🧪 Starting Google OAuth test...');

      // Check if environment is configured
      const envResult = testEnvironmentConfig();
      if (!envResult.allRequiredPresent) {
        throw new Error('Missing required environment variables. Please configure Supabase settings first.');
      }

      const result = await signInWithGoogleImproved();
      
      if (result.success) {
        setTestResult({
          success: true,
          message: 'Google OAuth successful!',
          details: {
            hasToken: !!result.token,
            hasUser: !!result.user,
            userEmail: result.user?.email,
            userName: result.user?.name,
          }
        });

        Alert.alert(
          '✅ Google OAuth Success',
          `Successfully authenticated!\n\nUser: ${result.user?.name || 'Unknown'}\nEmail: ${result.user?.email || 'Unknown'}`,
          [{ text: 'OK' }]
        );
      } else {
        throw new Error('OAuth failed');
      }
    } catch (error) {
      console.error('❌ Google OAuth test error:', error);
      
      setTestResult({
        success: false,
        message: 'Google OAuth failed',
        error: error.message
      });

      Alert.alert(
        '❌ Google OAuth Failed',
        `Error: ${error.message}`,
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Google OAuth Test Panel</Text>
      
      {/* Show Redirect URIs Button */}
      <TouchableOpacity
        style={[styles.button, styles.redirectButton]}
        onPress={handleShowRedirectUris}
      >
        <Ionicons name="link-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Show Redirect URIs</Text>
      </TouchableOpacity>

      {/* Environment Test Button */}
      <TouchableOpacity
        style={[styles.button, styles.environmentButton]}
        onPress={handleTestEnvironment}
      >
        <Ionicons name="settings-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Test Environment Config</Text>
      </TouchableOpacity>

      {/* Google OAuth Test Button */}
      <TouchableOpacity 
        style={[styles.button, styles.oauthButton, isLoading && styles.buttonDisabled]} 
        onPress={handleTestGoogleOAuth}
        disabled={isLoading}
      >
        <Ionicons name="logo-google" size={20} color="#fff" />
        <Text style={styles.buttonText}>
          {isLoading ? 'Testing Google OAuth...' : 'Test Google OAuth'}
        </Text>
      </TouchableOpacity>

      {/* Clear Google Cache Button */}
      <TouchableOpacity
        style={[styles.button, styles.clearCacheButton]}
        onPress={handleClearGoogleCache}
      >
        <Ionicons name="refresh-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>Clear Google Cache (Switch Account)</Text>
      </TouchableOpacity>

      {/* Test Result Display */}
      {testResult && (
        <View style={[styles.resultContainer, testResult.success ? styles.successResult : styles.errorResult]}>
          <Text style={styles.resultTitle}>
            {testResult.success ? '✅ Test Result' : '❌ Test Result'}
          </Text>
          <Text style={styles.resultMessage}>{testResult.message}</Text>
          
          {testResult.success && testResult.details && (
            <View style={styles.detailsContainer}>
              <Text style={styles.detailsTitle}>Details:</Text>
              <Text style={styles.detailText}>• Token received: {testResult.details.hasToken ? 'Yes' : 'No'}</Text>
              <Text style={styles.detailText}>• User data: {testResult.details.hasUser ? 'Yes' : 'No'}</Text>
              {testResult.details.userEmail && (
                <Text style={styles.detailText}>• Email: {testResult.details.userEmail}</Text>
              )}
              {testResult.details.userName && (
                <Text style={styles.detailText}>• Name: {testResult.details.userName}</Text>
              )}
            </View>
          )}
          
          {!testResult.success && testResult.error && (
            <Text style={styles.errorText}>Error: {testResult.error}</Text>
          )}
        </View>
      )}

      <Text style={styles.note}>
        Note: This is a test component for development. Check console logs for detailed information.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#f5f5f5',
    borderRadius: 10,
    margin: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    color: '#333',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  redirectButton: {
    backgroundColor: '#6f42c1',
  },
  environmentButton: {
    backgroundColor: '#6c757d',
  },
  oauthButton: {
    backgroundColor: '#4285F4',
  },
  clearCacheButton: {
    backgroundColor: '#ff9800',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  resultContainer: {
    padding: 15,
    borderRadius: 8,
    marginTop: 15,
    borderWidth: 1,
  },
  successResult: {
    backgroundColor: '#d4edda',
    borderColor: '#c3e6cb',
  },
  errorResult: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  resultMessage: {
    fontSize: 14,
    color: '#333',
    marginBottom: 10,
  },
  detailsContainer: {
    marginTop: 10,
  },
  detailsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  errorText: {
    fontSize: 12,
    color: '#721c24',
    fontStyle: 'italic',
  },
  note: {
    fontSize: 12,
    color: '#6c757d',
    textAlign: 'center',
    marginTop: 15,
    fontStyle: 'italic',
  },
});

export default GoogleOAuthTestButton;
