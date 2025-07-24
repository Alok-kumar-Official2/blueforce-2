// Custom Tab Bar component
import React from 'react';
import { View, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const TabBar = ({ state, descriptors, navigation }) => {
  const getTabIcon = (routeName, focused) => {
    let iconName;
    
    switch (routeName) {
      case 'index':
        iconName = focused ? 'home' : 'home-outline';
        break;
      case 'search':
        iconName = focused ? 'search' : 'search-outline';
        break;
      case 'jobs':
        iconName = focused ? 'briefcase' : 'briefcase-outline';
        break;
      case 'profile':
        iconName = focused ? 'person' : 'person-outline';
        break;
      default:
        iconName = 'ellipse-outline';
    }
    
    return iconName;
  };

  const getTabLabel = (routeName) => {
    switch (routeName) {
      case 'index':
        return 'Home';
      case 'search':
        return 'Search';
      case 'jobs':
        return 'Jobs';
      case 'profile':
        return 'Profile';
      default:
        return routeName;
    }
  };

  return (
    <View className="flex-row bg-white border-t border-gray-200 safe-area-bottom">
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const label = getTabLabel(route.name);
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: 'tabPress',
            target: route.key,
            canPreventDefault: true,
          });

          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            className="flex-1 items-center justify-center py-3"
          >
            <Ionicons
              name={getTabIcon(route.name, isFocused)}
              size={24}
              color={isFocused ? '#3B82F6' : '#9CA3AF'}
            />
            <Text
              className={`text-xs mt-1 ${
                isFocused ? 'text-blue-600' : 'text-gray-500'
              }`}
            >
              {label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

export default TabBar;
