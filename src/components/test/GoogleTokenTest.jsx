import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, Alert, Clipboard } from 'react-native';
import { authenticateWithGoogle } from '../../services/auth/authIntegration';

const GoogleTokenTest = () => {
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      console.log('🚀 Testing Google OAuth for token generation...');
      
      const result = await authenticateWithGoogle();
      
      if (result.success && result.accessToken) {
        console.log('✅ SUCCESS! Google OAuth completed');
        console.log('📋 Full Result:', JSON.stringify(result, null, 2));
        
        setTokenData(result);
        
        Alert.alert(
          '🎉 Success!', 
          'Google access token generated successfully!\n\nCheck the screen below for token details.',
          [{ text: 'Great!' }]
        );
      } else {
        throw new Error('No access token received');
      }
    } catch (error) {
      console.error('❌ Google OAuth failed:', error);
      Alert.alert('OAuth Failed', error.message);
      setTokenData(null);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text, label) => {
    Clipboard.setString(text);
    Alert.alert('Copied!', `${label} copied to clipboard`);
  };

  const clearData = () => {
    setTokenData(null);
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Google OAuth Token Test</Text>
      <Text style={styles.subtitle}>
        This will generate a Google access token without backend calls
      </Text>

      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleGoogleAuth}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? '🔄 Getting Token...' : '🚀 Get Google Access Token'}
        </Text>
      </TouchableOpacity>

      {tokenData && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>✅ Token Generated Successfully!</Text>
          
          {/* User Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👤 User Information</Text>
            <Text style={styles.label}>Name:</Text>
            <Text style={styles.value}>{tokenData.userInfo.name}</Text>
            
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{tokenData.userInfo.email}</Text>
            
            <Text style={styles.label}>Picture:</Text>
            <Text style={styles.value}>{tokenData.userInfo.picture}</Text>
            
            <Text style={styles.label}>Verified:</Text>
            <Text style={styles.value}>{tokenData.userInfo.verified_email ? 'Yes' : 'No'}</Text>
          </View>

          {/* Access Token */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🔑 Access Token</Text>
            <Text style={styles.label}>Token (first 50 chars):</Text>
            <Text style={styles.tokenPreview}>
              {tokenData.accessToken.substring(0, 50)}...
            </Text>
            
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={() => copyToClipboard(tokenData.accessToken, 'Access Token')}
            >
              <Text style={styles.copyButtonText}>📋 Copy Full Access Token</Text>
            </TouchableOpacity>
          </View>

          {/* Refresh Token */}
          {tokenData.refreshToken && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>🔄 Refresh Token</Text>
              <Text style={styles.label}>Token (first 50 chars):</Text>
              <Text style={styles.tokenPreview}>
                {tokenData.refreshToken.substring(0, 50)}...
              </Text>
              
              <TouchableOpacity 
                style={styles.copyButton}
                onPress={() => copyToClipboard(tokenData.refreshToken, 'Refresh Token')}
              >
                <Text style={styles.copyButtonText}>📋 Copy Full Refresh Token</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Raw Data */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📋 Raw Data (for backend)</Text>
            <TouchableOpacity 
              style={styles.copyButton}
              onPress={() => copyToClipboard(JSON.stringify(tokenData, null, 2), 'Full Token Data')}
            >
              <Text style={styles.copyButtonText}>📋 Copy All Data as JSON</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.clearButton} onPress={clearData}>
            <Text style={styles.clearButtonText}>🗑️ Clear Data</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.instructions}>
        <Text style={styles.instructionsTitle}>📝 Instructions:</Text>
        <Text style={styles.instructionsText}>
          1. Click "Get Google Access Token" button{'\n'}
          2. Complete Google OAuth in browser{'\n'}
          3. Token and user info will be displayed below{'\n'}
          4. Copy the token for your backend implementation{'\n'}
          5. No backend calls are made - just token generation
        </Text>
      </View>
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
    marginBottom: 10,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 30,
    color: '#666',
  },
  button: {
    backgroundColor: '#4285F4',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  resultTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'green',
    textAlign: 'center',
    marginBottom: 20,
  },
  section: {
    marginBottom: 20,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#555',
  },
  value: {
    fontSize: 14,
    marginBottom: 5,
    color: '#333',
  },
  tokenPreview: {
    fontSize: 12,
    fontFamily: 'monospace',
    backgroundColor: '#f8f8f8',
    padding: 10,
    borderRadius: 5,
    marginBottom: 10,
  },
  copyButton: {
    backgroundColor: '#28a745',
    padding: 10,
    borderRadius: 5,
    alignItems: 'center',
  },
  copyButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  clearButton: {
    backgroundColor: '#dc3545',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  clearButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  instructions: {
    backgroundColor: '#e7f3ff',
    padding: 15,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  instructionsText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#555',
  },
});

export default GoogleTokenTest;
