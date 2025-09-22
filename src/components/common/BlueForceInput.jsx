import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

/**
 * BlueForce Input Component
 * 
 * Consistent input field component matching your brand guidelines
 * Features:
 * - Clean black/white design
 * - Blue focus states
 * - Poppins font
 * - Icon support
 * - Error states
 * - Password visibility toggle
 */
const BlueForceInput = ({
  label,
  placeholder,
  value,
  onChangeText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  leftIcon,
  rightIcon,
  style = {},
  inputStyle = {},
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleFocus = () => {
    setIsFocused(true);
  };

  const handleBlur = () => {
    setIsFocused(false);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const getContainerStyle = () => {
    return {
      borderWidth: 1,
      borderColor: error ? '#FF3B30' : isFocused ? '#007AFF' : '#E5E5E5',
      backgroundColor: disabled ? '#F5F5F5' : '#FFFFFF',
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: multiline ? 'flex-start' : 'center',
      minHeight: multiline ? numberOfLines * 20 + 24 : 48,
    };
  };

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <Text style={styles.label}>
          {label}
        </Text>
      )}
      
      <View style={getContainerStyle()}>
        {leftIcon && (
          <View style={styles.iconContainer}>
            {typeof leftIcon === 'string' ? (
              <Ionicons
                name={leftIcon}
                size={20}
                color={isFocused ? '#007AFF' : '#666666'}
              />
            ) : (
              leftIcon
            )}
          </View>
        )}
        
        <TextInput
          style={[styles.input, inputStyle, multiline && styles.multilineInput]}
          placeholder={placeholder}
          placeholderTextColor="#999999"
          value={value}
          onChangeText={onChangeText}
          onFocus={handleFocus}
          onBlur={handleBlur}
          secureTextEntry={secureTextEntry && !showPassword}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={!disabled}
          multiline={multiline}
          numberOfLines={numberOfLines}
          textAlignVertical={multiline ? 'top' : 'center'}
          {...props}
        />
        
        {secureTextEntry && (
          <TouchableOpacity 
            onPress={togglePasswordVisibility}
            style={styles.iconContainer}
          >
            <Ionicons 
              name={showPassword ? 'eye-off' : 'eye'} 
              size={20} 
              color="#666666" 
            />
          </TouchableOpacity>
        )}
        
        {rightIcon && !secureTextEntry && (
          <View style={styles.iconContainer}>
            <Ionicons 
              name={rightIcon} 
              size={20} 
              color={isFocused ? '#007AFF' : '#666666'} 
            />
          </View>
        )}
      </View>
      
      {error && (
        <Text style={styles.errorText}>
          {error}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    fontWeight: '500',
    color: '#000000',
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#000000',
    paddingVertical: 0, // Remove default padding
  },
  multilineInput: {
    paddingTop: 8,
    paddingBottom: 8,
  },
  iconContainer: {
    marginHorizontal: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    color: '#FF3B30',
    marginTop: 4,
  },
});

export default BlueForceInput;
