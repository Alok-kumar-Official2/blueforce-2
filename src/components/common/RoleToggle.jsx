import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';

const RoleToggle = ({ onSelect }) => {
  const [selectedRole, setSelectedRole] = useState('Employee');

  const handleSelect = (role) => {
    setSelectedRole(role);
    onSelect && onSelect(role);
  };

  return (
    <View style={styles.toggleContainer}>
      <TouchableOpacity
        style={[
          styles.toggleButton,
          selectedRole === 'Employee' && styles.selectedButton,
        ]}
        onPress={() => handleSelect('Employee')}
      >
        <Ionicons
          name="person"
          size={18}
          color={selectedRole === 'Employee' ? '#333' : '#999'}
        />
        <Text
          style={[
            styles.toggleText,
            selectedRole === 'Employee' && styles.selectedText,
          ]}
        >
          Employee
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.toggleButton,
          selectedRole === 'Employer' && styles.selectedButton,
        ]}
        onPress={() => handleSelect('Employer')}
      >
        <Ionicons
          name="briefcase"
          size={18}
          color={selectedRole === 'Employer' ? '#333' : '#999'}
        />
        <Text
          style={[
            styles.toggleText,
            selectedRole === 'Employer' && styles.selectedText,
          ]}
        >
          Employer
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    padding: 4,
    marginVertical: 20,
  },
  toggleButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 6,
    marginHorizontal: 2,
  },
  toggleText: {
    marginLeft: 6,
    fontSize: 15,
    color: '#777',
  },
  selectedButton: {
    backgroundColor: '#fff',
    elevation: 2,
  },
  selectedText: {
    color: '#333',
    fontWeight: '600',
  },
});

export default RoleToggle;
