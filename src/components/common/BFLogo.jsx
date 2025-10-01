import React from 'react';
import { Image, StyleSheet, View } from 'react-native';

/**
 * BF Logo Component
 * 
 * Simple logo component using your bf_Logo.png file
 */
const BFLogo = ({ size = 'medium', style }) => {
  const logoSize = size === 'large' ? 120 : 
                   size === 'medium' ? 80 : 
                   size === 'small' ? 60 : 
                   size === 'extraSmall' ? 32 : 60;

  return (
    <View style={[styles.container, style]}>
      <Image 
        source={require('../../../assets/images/bf_Logo_header.png')}
        style={[styles.logo, { width: logoSize, height: logoSize }]}
        resizeMode="contain"
      />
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
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
});

export default BFLogo;
