// Search Bar component
import React from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const SearchBar = ({ 
  value, 
  onChangeText, 
  onSearch,
  onFilter,
  placeholder = 'Search jobs...',
  showFilterButton = true,
  className = '' 
}) => {
  return (
    <View className={`flex-row items-center bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}>
      <View className="flex-1 flex-row items-center px-4 py-3">
        <Ionicons name="search" size={20} color="#9CA3AF" />
        <TextInput
          className="flex-1 ml-3 text-gray-900"
          placeholder={placeholder}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
      </View>
      
      {showFilterButton && (
        <TouchableOpacity
          onPress={onFilter}
          className="px-4 py-3 border-l border-gray-200"
        >
          <Ionicons name="options" size={20} color="#6B7280" />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default SearchBar;
