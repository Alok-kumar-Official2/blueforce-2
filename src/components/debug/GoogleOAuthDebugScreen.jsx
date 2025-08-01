import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert } from 'react-native';
import { runAllDebugTests, debugGoogleOAuthConfig, testBackendEndpoint, testGoogleOAuthUrl } from '../../test/googleOAuthDebug';
import { authenticateWithGoogle } from '../../services/auth/authIntegration';

const GoogleOAuthDebugScreen = () => {
  const [debugResults, setDebugResults] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Run basic config check on mount
    const config = debugGoogleOAuthConfig();
    setDebugResults({ config });
  }, []);

  const runFullDebug = async () => {
    setLoading(true);
    try {
      const results = await runAllDebugTests();
      setDebugResults(results);
    } catch (error) {
      console.error('Debug test error:', error);
      Alert.alert('Debug Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const testGoogleAuth = async () => {
    setLoading(true);
    try {
      console.log('🧪 Testing actual Google OAuth...');
      const result = await authenticateWithGoogle();
      
      if (result.success) {
        Alert.alert('Success!', 'Google OAuth is working correctly!');
      } else {
        Alert.alert('Failed', 'Google OAuth failed - check console logs');
      }
    } catch (error) {
      console.error('Google OAuth test error:', error);
      Alert.alert('OAuth Test Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStatus = (status) => {
    return (
      <Text style={status ? styles.success : styles.error}>
        {status ? '✅' : '❌'}
      </Text>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Google OAuth Debug</Text>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Configuration Status</Text>
        
        {debugResults?.config && (
          <View>
            <View style={styles.row}>
              <Text>Google Client ID: </Text>
              {renderStatus(debugResults.config.hasClientId)}
            </View>
            <View style={styles.row}>
              <Text>API Base URL: </Text>
              {renderStatus(debugResults.config.hasApiUrl)}
            </View>
            {debugResults.config.clientId && (
              <Text style={styles.detail}>
                Client ID: {debugResults.config.clientId.substring(0, 20)}...
              </Text>
            )}
            {debugResults.config.apiUrl && (
              <Text style={styles.detail}>
                API URL: {debugResults.config.apiUrl}
              </Text>
            )}
          </View>
        )}
      </View>

      {debugResults?.urlTest && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Google OAuth URL</Text>
          <View style={styles.row}>
            <Text>URL Generation: </Text>
            {renderStatus(debugResults.urlTest.success)}
          </View>
          {debugResults.urlTest.error && (
            <Text style={styles.error}>Error: {debugResults.urlTest.error}</Text>
          )}
        </View>
      )}

      {debugResults?.backendTest && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Backend Endpoint</Text>
          <View style={styles.row}>
            <Text>Endpoint Available: </Text>
            {renderStatus(debugResults.backendTest.available)}
          </View>
          {debugResults.backendTest.error && (
            <Text style={styles.detail}>Status: {debugResults.backendTest.error}</Text>
          )}
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity 
          style={[styles.button, styles.debugButton]} 
          onPress={runFullDebug}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Running Tests...' : 'Run Full Debug'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.button, styles.testButton]} 
          onPress={testGoogleAuth}
          disabled={loading}
        >
          <Text style={styles.buttonText}>
            {loading ? 'Testing...' : 'Test Google OAuth'}
          </Text>
        </TouchableOpacity>
      </View>

      {debugResults?.allPassed === false && (
        <View style={styles.troubleshoot}>
          <Text style={styles.troubleshootTitle}>🔧 Troubleshooting</Text>
          <Text style={styles.troubleshootText}>
            Issues found. Check console logs for details.
          </Text>
          <Text style={styles.troubleshootText}>
            Common fixes:
          </Text>
          <Text style={styles.troubleshootText}>
            • Add backend endpoint: /auth/jobseeker/google-access-token
          </Text>
          <Text style={styles.troubleshootText}>
            • Check Google Client ID in .env file
          </Text>
          <Text style={styles.troubleshootText}>
            • Verify API_BASE_URL is correct
          </Text>
        </View>
      )}

      {debugResults?.allPassed === true && (
        <View style={styles.success}>
          <Text style={styles.successText}>
            🎉 All tests passed! Google OAuth should work.
          </Text>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 5,
  },
  detail: {
    fontSize: 12,
    color: '#666',
    marginTop: 5,
  },
  success: {
    color: 'green',
    fontWeight: 'bold',
  },
  error: {
    color: 'red',
    fontWeight: 'bold',
  },
  buttonContainer: {
    marginTop: 20,
  },
  button: {
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    alignItems: 'center',
  },
  debugButton: {
    backgroundColor: '#007AFF',
  },
  testButton: {
    backgroundColor: '#4285F4',
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  troubleshoot: {
    backgroundColor: '#fff3cd',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  troubleshootTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  troubleshootText: {
    fontSize: 14,
    marginBottom: 5,
  },
  successContainer: {
    backgroundColor: '#d4edda',
    padding: 15,
    borderRadius: 8,
    marginTop: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#28a745',
  },
  successText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#155724',
  },
});

export default GoogleOAuthDebugScreen;
