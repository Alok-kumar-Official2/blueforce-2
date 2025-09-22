import React, { useState } from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator } from 'react-native';

/**
 * BlueForce Button Component
 * 
 * Consistent button component matching your brand guidelines
 * Features:
 * - Primary (black) and secondary (white) variants
 * - Hover effects (blue on hover)
 * - Loading states
 * - Poppins font
 * - Customizable sizes
 */
const BlueForceButton = ({
  title,
  onPress,
  variant = 'primary', // 'primary', 'secondary', 'outline'
  size = 'medium', // 'small', 'medium', 'large'
  disabled = false,
  loading = false,
  style = {},
  textStyle = {},
  ...props
}) => {
  const [isPressed, setIsPressed] = useState(false);

  // Size configurations
  const sizeConfig = {
    small: {
      paddingVertical: 8,
      paddingHorizontal: 16,
      fontSize: 14,
      borderRadius: 6,
    },
    medium: {
      paddingVertical: 12,
      paddingHorizontal: 24,
      fontSize: 16,
      borderRadius: 8,
    },
    large: {
      paddingVertical: 16,
      paddingHorizontal: 32,
      fontSize: 18,
      borderRadius: 10,
    },
  };

  const config = sizeConfig[size] || sizeConfig.medium;

  // Get button styles based on variant and state
  const getButtonStyle = () => {
    const baseStyle = {
      paddingVertical: config.paddingVertical,
      paddingHorizontal: config.paddingHorizontal,
      borderRadius: config.borderRadius,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      minHeight: config.paddingVertical * 2 + config.fontSize + 8,
    };

    if (disabled || loading) {
      return {
        ...baseStyle,
        backgroundColor: '#E5E5E5',
        borderWidth: 0,
      };
    }

    switch (variant) {
      case 'primary':
        return {
          ...baseStyle,
          backgroundColor: isPressed ? '#007AFF' : '#000000',
          borderWidth: 0,
        };
      case 'secondary':
        return {
          ...baseStyle,
          backgroundColor: isPressed ? '#F5F5F5' : '#FFFFFF',
          borderWidth: 1,
          borderColor: '#E5E5E5',
        };
      case 'outline':
        return {
          ...baseStyle,
          backgroundColor: isPressed ? '#007AFF' : 'transparent',
          borderWidth: 2,
          borderColor: isPressed ? '#007AFF' : '#000000',
        };
      default:
        return baseStyle;
    }
  };

  // Get text styles based on variant and state
  const getTextStyle = () => {
    const baseTextStyle = {
      fontSize: config.fontSize,
      fontFamily: 'Poppins-Medium',
      fontWeight: '500',
    };

    if (disabled || loading) {
      return {
        ...baseTextStyle,
        color: '#999999',
      };
    }

    switch (variant) {
      case 'primary':
        return {
          ...baseTextStyle,
          color: '#FFFFFF',
        };
      case 'secondary':
        return {
          ...baseTextStyle,
          color: '#000000',
        };
      case 'outline':
        return {
          ...baseTextStyle,
          color: isPressed ? '#FFFFFF' : '#000000',
        };
      default:
        return baseTextStyle;
    }
  };

  const handlePressIn = () => {
    setIsPressed(true);
  };

  const handlePressOut = () => {
    setIsPressed(false);
  };

  return (
    <TouchableOpacity
      style={[getButtonStyle(), style]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={0.8}
      {...props}
    >
      {loading && (
        <ActivityIndicator 
          size="small" 
          color={variant === 'primary' ? '#FFFFFF' : '#000000'} 
          style={{ marginRight: 8 }}
        />
      )}
      <Text style={[getTextStyle(), textStyle]}>
        {title}
      </Text>
    </TouchableOpacity>
  );
};

export default BlueForceButton;
