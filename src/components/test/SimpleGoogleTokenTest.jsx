import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { authenticateWithGoogle } from '../../services/auth/authIntegration';

const SimpleGoogleTokenTest = () => {
  const [tokenData, setTokenData] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      console.log('🚀 Testing Google OAuth for token generation...');
      
      const result = await authenticateWithGoogle();
      
      if (result.success && result.accessToken) {
        console.log('✅ SUCCESS! Google OAuth completed');
        console.log('🔑 Access Token:', result.accessToken);
        console.log('👤 User Info:', result.userInfo);
        
        setTokenData(result);
        
        Alert.alert(
          '🎉 Token Generated!', 
          `User: ${result.userInfo.name}\nEmail: ${result.userInfo.email}\n\nToken: ${result.accessToken.substring(0, 30)}...\n\nCheck console for full token.`,
          [
            {
              text: 'Copy Token',
              onPress: () => {
                // You can implement clipboard copy here if needed
                console.log('Full Access Token:', result.accessToken);
              }
            },
            { text: 'OK' }
          ]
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

  const clearData = () => {
    setTokenData(null);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🧪 Google Token Test</Text>
      
      <TouchableOpacity 
        style={[styles.button, loading && styles.buttonDisabled]} 
        onPress={handleGoogleAuth}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? '🔄 Getting Token...' : '🚀 Get Google Token'}
        </Text>
      </TouchableOpacity>

      {tokenData && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>✅ Token Generated!</Text>
          
          <Text style={styles.label}>User:</Text>
          <Text style={styles.value}>{tokenData.userInfo.name}</Text>
          
          <Text style={styles.label}>Email:</Text>
          <Text style={styles.value}>{tokenData.userInfo.email}</Text>
          
          <Text style={styles.label}>Token (first 50 chars):</Text>
          <Text style={styles.tokenPreview}>
            {tokenData.accessToken.substring(0, 50)}...
          </Text>
          
          <Text style={styles.note}>
            📋 Full token logged to console
          </Text>

          <TouchableOpacity style={styles.clearButton} onPress={clearData}>
            <Text style={styles.clearButtonText}>🗑️ Clear</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f0f8ff',
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
    borderWidth: 1,
    borderColor: '#4285F4',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: '#333',
  },
  button: {
    backgroundColor: '#4285F4',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: '#ccc',
  },
  buttonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  resultTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'green',
    textAlign: 'center',
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    fontWeight: 'bold',
    marginTop: 8,
    color: '#555',
  },
  value: {
    fontSize: 12,
    marginBottom: 5,
    color: '#333',
  },
  tokenPreview: {
    fontSize: 10,
    fontFamily: 'monospace',
    backgroundColor: '#f8f8f8',
    padding: 8,
    borderRadius: 4,
    marginBottom: 10,
  },
  note: {
    fontSize: 11,
    color: '#666',
    textAlign: 'center',
    marginBottom: 10,
  },
  clearButton: {
    backgroundColor: '#dc3545',
    padding: 8,
    borderRadius: 5,
    alignItems: 'center',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
});

export default SimpleGoogleTokenTest;
