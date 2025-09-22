import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, Image, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

const AnimatedLogo = ({ size = 'large', style, showCompanyName = true }) => {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const textFadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo animation sequence
    Animated.sequence([
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
      ]),
      // Text fade in after logo
      Animated.timing(textFadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Fixed logo size to maintain aspect ratio
  const getLogoSize = () => {
    switch (size) {
      case 'large': return { width: 200, height: 200 };
      case 'medium': return { width: 140, height: 140 };
      case 'small': return { width: 100, height: 100 };
      default: return { width: 200, height: 200 };
    }
  };

  const logoSize = getLogoSize();

  return (
    <View style={[styles.container, style]}>
      <Animated.View
        style={[
          {
            transform: [{ scale: scaleAnim }],
            opacity: fadeAnim,
          },
        ]}
      >
        <Image
          source={require('../../../assets/images/animated-logo.gif')}
          style={[styles.logo, { width: logoSize.width, height: logoSize.height }]}
          resizeMode="contain"
        />
      </Animated.View>

      {showCompanyName && (
        <Animated.View style={[styles.textContainer, { opacity: textFadeAnim }]}>
          <Text style={styles.companyName}>BLUEFORCE</Text>
          <Text style={styles.tagline}>CERTIFIED</Text>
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
  logo: {
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  textContainer: {
    alignItems: 'center',
    marginTop: 20,
  },
  companyName: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    letterSpacing: 2,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    fontWeight: '500',
    color: '#666666',
    letterSpacing: 1,
    marginTop: 4,
    textAlign: 'center',
  },
});

export default AnimatedLogo;
