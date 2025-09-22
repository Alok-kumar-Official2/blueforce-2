import React from 'react';
import { Text, View } from 'react-native';
import { commonStyles } from '../../styles/globalStyles';
import BFLogo from './BFLogo';

/**
 * Reusable Logo with Company Name Component
 * 
 * Displays the BlueForce logo with company name below it
 * Used consistently across auth screens and other parts of the app
 */
const LogoWithName = ({ 
  size = 'medium', 
  showName = true, 
  containerStyle = {},
  nameStyle = {} 
}) => {
  return (
    <View style={[commonStyles.logoWithNameContainer, containerStyle]}>
      <BFLogo size={size} />
      {showName && (
        <Text style={[commonStyles.companyName, nameStyle]}>
          BLUEFORCE CERTIFIED
        </Text>
      )}
    </View>
  );
};

export default LogoWithName;
