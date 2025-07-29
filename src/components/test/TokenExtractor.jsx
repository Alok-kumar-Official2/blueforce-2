import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { signInWithGoogleImproved } from '../../services/auth/improvedGoogleAuth';

const TokenExtractor = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [tokenData, setTokenData] = useState(null);

  const extractGoogleToken = async () => {
    try {
      setIsLoading(true);
      setTokenData(null);

      console.log('🔑 Extracting Google ID token for backend testing...');

      // Modify the OAuth flow to capture the token
      const result = await signInWithGoogleImproved();

      if (result.success && result.idToken) {
        const tokenInfo = {
          idToken: result.idToken,
          timestamp: new Date().toISOString(),
          expiresIn: '1 hour',
          user: result.user,
        };

        setTokenData(tokenInfo);

        // Log token to console for easy copying
        console.log('🔑 ===== GOOGLE ID TOKEN FOR POSTMAN =====');
        console.log('📋 TOKEN:', tokenInfo.idToken);
        console.log('👤 USER:', tokenInfo.user?.email);
        console.log('⏰ EXPIRES: 1 hour from now');
        console.log('🚀 POSTMAN REQUEST:');
        console.log(`POST https://devapi.blueforce.app/auth/jobseeker/google-login`);
        console.log(`Content-Type: application/json`);
        console.log(`Body: {"id_token": "${tokenInfo.idToken}", "platform": "web"}`);
        console.log('🔑 ========================================');

        Alert.alert(
          '✅ Token Extracted!',
          'Google ID token has been logged to console. Open browser console (F12) to copy the token.',
          [{ text: 'OK' }]
        );
      } else {
        throw new Error('Failed to extract token from OAuth result');
      }
    } catch (error) {
      console.error('❌ Token extraction error:', error);
      Alert.alert(
        '❌ Token Extraction Failed',
        `Error: ${error.message}`,
        [{ text: 'OK' }]
      );
    } finally {
      setIsLoading(false);
    }
  };

  const logTokenToConsole = () => {
    if (tokenData?.idToken) {
      console.log('🔑 ===== GOOGLE ID TOKEN FOR POSTMAN =====');
      console.log('📋 TOKEN:', tokenData.idToken);
      console.log('� USER:', tokenData.user?.email);
      console.log('⏰ EXPIRES: 1 hour from now');
      console.log('🚀 POSTMAN REQUEST:');
      console.log(`POST https://devapi.blueforce.app/auth/jobseeker/google-login`);
      console.log(`Content-Type: application/json`);
      console.log(`Body: {"id_token": "${tokenData.idToken}", "platform": "web"}`);
      console.log('🔑 ========================================');

      Alert.alert(
        '📋 Logged to Console!',
        'Token and Postman request details have been logged to browser console. Open console (F12) to copy.',
        [{ text: 'OK' }]
      );
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>🔑 Google ID Token Extractor</Text>
      <Text style={styles.subtitle}>For Backend Development & Testing</Text>

      {/* Extract Token Button */}
      <TouchableOpacity 
        style={[styles.button, styles.extractButton, isLoading && styles.buttonDisabled]} 
        onPress={extractGoogleToken}
        disabled={isLoading}
      >
        <Ionicons name="key-outline" size={20} color="#fff" />
        <Text style={styles.buttonText}>
          {isLoading ? 'Extracting Token...' : 'Extract Google ID Token'}
        </Text>
      </TouchableOpacity>

      {/* Token Display */}
      {tokenData && (
        <View style={styles.tokenContainer}>
          <Text style={styles.tokenTitle}>✅ Token Extracted Successfully!</Text>
          
          {/* User Info */}
          <View style={styles.userInfo}>
            <Text style={styles.userInfoTitle}>👤 User Information:</Text>
            <Text style={styles.userInfoText}>Email: {tokenData.user?.email}</Text>
            <Text style={styles.userInfoText}>Name: {tokenData.user?.name}</Text>
            <Text style={styles.userInfoText}>Extracted: {new Date(tokenData.timestamp).toLocaleString()}</Text>
            <Text style={styles.userInfoText}>⏰ Expires: {tokenData.expiresIn}</Text>
          </View>

          {/* Token Display */}
          <Text style={styles.tokenLabel}>🔑 Google ID Token:</Text>
          <TextInput
            style={styles.tokenInput}
            value={tokenData.idToken}
            multiline
            numberOfLines={6}
            editable={false}
            selectTextOnFocus
          />

          {/* Action Buttons */}
          <View style={styles.buttonRow}>
            <TouchableOpacity
              style={[styles.button, styles.copyButton]}
              onPress={logTokenToConsole}
            >
              <Ionicons name="terminal-outline" size={16} color="#fff" />
              <Text style={styles.smallButtonText}>Log to Console</Text>
            </TouchableOpacity>
          </View>

          {/* Instructions */}
          <View style={styles.instructions}>
            <Text style={styles.instructionsTitle}>📋 How to Test in Postman:</Text>
            <Text style={styles.instructionText}>1. Copy the token above</Text>
            <Text style={styles.instructionText}>2. Open Postman</Text>
            <Text style={styles.instructionText}>3. Create POST request to:</Text>
            <Text style={styles.instructionCode}>https://devapi.blueforce.app/auth/jobseeker/google-login</Text>
            <Text style={styles.instructionText}>4. Set Content-Type: application/json</Text>
            <Text style={styles.instructionText}>5. Use this body:</Text>
            <Text style={styles.instructionCode}>{"{"}"id_token": "PASTE_TOKEN_HERE", "platform": "web"{"}"}</Text>
            <Text style={styles.warningText}>⚠️ Token expires in 1 hour!</Text>
          </View>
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
    textAlign: 'center',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#007bff',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginBottom: 15,
    gap: 8,
  },
  extractButton: {
    backgroundColor: '#28a745',
  },
  copyButton: {
    backgroundColor: '#17a2b8',
    flex: 1,
    marginRight: 5,
  },
  postmanButton: {
    backgroundColor: '#ff6b35',
    flex: 1,
    marginLeft: 5,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  smallButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  tokenContainer: {
    backgroundColor: '#fff',
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tokenTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#28a745',
    marginBottom: 15,
    textAlign: 'center',
  },
  userInfo: {
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
  },
  userInfoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  userInfoText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  tokenLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  tokenInput: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 15,
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 15,
    minHeight: 120,
    textAlignVertical: 'top',
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  instructions: {
    backgroundColor: '#e9ecef',
    padding: 15,
    borderRadius: 8,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  instructionText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  instructionCode: {
    fontSize: 12,
    fontFamily: 'monospace',
    backgroundColor: '#f8f9fa',
    padding: 8,
    borderRadius: 4,
    marginVertical: 5,
    color: '#333',
  },
  warningText: {
    fontSize: 14,
    color: '#dc3545',
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
});

export default TokenExtractor;
