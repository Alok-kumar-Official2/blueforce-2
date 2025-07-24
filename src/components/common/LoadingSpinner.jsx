// Common Loading Spinner component
import React from 'react';
import { View, ActivityIndicator, Text } from 'react-native';

const LoadingSpinner = ({ 
  size = 'large', 
  color = '#3B82F6', 
  text = 'Loading...', 
  showText = true,
  className = '' 
}) => {
  return (
    <View className={`flex-1 justify-center items-center ${className}`}>
      <ActivityIndicator size={size} color={color} />
      {showText && (
        <Text className="text-gray-600 mt-2 text-center">{text}</Text>
      )}
    </View>
  );
};

export default LoadingSpinner;
