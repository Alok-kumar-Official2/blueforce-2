// components/GoogleSignInButton.jsx
import React from 'react';
import { StyleSheet, Text, TouchableOpacity } from 'react-native';
import { signInWithGoogle } from '../../utils/auth';


const GoogleSignInButton = ({ onSuccess }) => {
  const handlePress = async () => {
    try {
      const result = await signInWithGoogle();
      if (onSuccess) onSuccess(result);
    } catch (error) {
      alert("Google Sign-In failed: " + error.message);
    }
  };

  return (
    <TouchableOpacity style={styles.button} onPress={handlePress}>
      <Text style={styles.text}>Sign in with Google</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    backgroundColor: '#4285F4',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  text: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default GoogleSignInButton;
