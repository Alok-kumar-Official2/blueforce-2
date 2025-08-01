
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Button, StyleSheet, Text, View } from 'react-native';
import { authenticateWithGoogle } from '../../services/auth/authIntegration';

const GoogleSignInButton = ({
  onSuccess,
  onError,
  style,
  title = "Sign in with Google"
}) => {
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    try {
      setLoading(true);
      console.log('🚀 Starting Google OAuth from GoogleSignInButton...');

      // Use the new access token authentication method
      const result = await authenticateWithGoogle();

      if (result.success && result.accessToken) {
        console.log('✅ Google OAuth successful!');
        console.log('🔑 Access Token:', result.accessToken.substring(0, 30) + '...');
        console.log('👤 User Info:', result.userInfo);

        // Show detailed success message with token info
        Alert.alert(
          'Google OAuth Success!',
          `✅ Access Token Generated!\n\n` +
          `User: ${result.userInfo.name}\n` +
          `Email: ${result.userInfo.email}\n\n` +
          `Token (first 30 chars): ${result.accessToken.substring(0, 30)}...\n\n` +
          `Check console for full token details.`,
          [{ text: 'OK' }]
        );

        // Call success callback if provided
        if (onSuccess) {
          onSuccess(result);
        }
      } else {
        throw new Error('Authentication failed - no access token received');
      }

    } catch (error) {
      console.error('❌ Google OAuth failed:', error);

      // Show user-friendly error message
      const errorMessage = error.message.includes('access_token')
        ? 'Backend configuration issue. Please contact support.'
        : error.message.includes('cancelled')
        ? 'Sign in was cancelled'
        : 'Google sign in failed. Please try again.';

      Alert.alert('Sign In Failed', errorMessage);

      // Call error callback if provided
      if (onError) {
        onError(error);
      }
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 10 }, style]}>
        <ActivityIndicator size="small" color="#4285F4" />
        <Button title="Signing in..." disabled={true} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>🚀 Google OAuth Token Test</Text>
      <Button
        title={title}
        onPress={handleGoogleSignIn}
        disabled={loading}
        color="#4285F4"
        style={style}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 10,
    marginVertical: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 15,
    color: '#333',
  },
});

export default GoogleSignInButton;
