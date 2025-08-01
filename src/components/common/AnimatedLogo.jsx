import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const AnimatedLogo = ({ size = 'large', showText = true, style }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo animation sequence
    Animated.sequence([
      // Scale up the logo
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      // Fade in the logo
      Animated.timing(fadeAnim,{
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous subtle rotation
    Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 8000,
        useNativeDriver: true,
      })
    ).start();

    // Text fade in after logo
    if (showText) {
      setTimeout(() => {
        Animated.timing(textFadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }).start();
      }, 1000);
    }
  }, []);

  const logoSize = size === 'large' ? 120 : size === 'medium' ? 80 : 60;
  const textSize = size === 'large' ? 32 : size === 'medium' ? 24 : 18;

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          styles.logoContainer,
          {
            transform: [
              { scale: scaleAnim },
              { rotate: rotation },
            ],
            opacity: fadeAnim,
          },
        ]}
      >
        <LinearGradient
          colors={['#4A90E2', '#357ABD', '#2E5B8A']}
          style={[styles.logoBackground, { width: logoSize, height: logoSize }]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <Ionicons name="briefcase" size={logoSize * 0.5} color="#FFFFFF" />
        </LinearGradient>
      </Animated.View>

      {showText && (
        <Animated.View style={[styles.textContainer, { opacity: textFadeAnim }]}>
          <Text style={[styles.logoText, { fontSize: textSize }]}>
            Blue<Text style={styles.logoTextAccent}>Force</Text>
          </Text>
          <Text style={[styles.tagline, { fontSize: textSize * 0.4 }]}>
            Your Career, Our Mission
          </Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    shadowColor: '#4A90E2',
    shadowOffset: {
      width: 0,
      height: 8,
    },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 15,
  },
  logoBackground: {
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  logoText: {
    fontWeight: 'bold',
    color: '#2E5B8A',
    letterSpacing: 1,
  },
  logoTextAccent: {
    color: '#4A90E2',
  },
  tagline: {
    color: '#666',
    marginTop: 5,
    fontStyle: 'italic',
    letterSpacing: 0.5,
  },
});

export default AnimatedLogo;
