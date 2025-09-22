// Search Bar component
import { Ionicons } from '@expo/vector-icons';
import { TextInput, TouchableOpacity, View } from 'react-native';
import { COLORS } from '../../../constant/colors';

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
    <View 
      style={{ 
        backgroundColor: COLORS.background.card,
        borderColor: COLORS.border.light 
      }}
      className={`flex-row items-center rounded-lg shadow-sm border ${className}`}
    >
      <View className="flex-1 flex-row items-center px-4 py-3">
        <Ionicons name="search" size={20} color={COLORS.text.tertiary} />
        <TextInput
          style={{ color: COLORS.text.primary }}
          className="flex-1 ml-3"
          placeholder={placeholder}
          placeholderTextColor={COLORS.text.tertiary}
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSearch}
          returnKeyType="search"
        />
      </View>
      
      {showFilterButton && (
        <TouchableOpacity
          onPress={onFilter}
          style={{ borderLeftColor: COLORS.border.light }}
          className="px-4 py-3 border-l"
        >
          <Ionicons name="options" size={20} color={COLORS.text.secondary} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export default SearchBar;
