import { MaterialIcons } from '@expo/vector-icons';
import React from 'react';
import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { Colors } from '../../../assets/Colors';

const VerificationStatus = ({ 
  type, // 'mobile' or 'email'
  value, // phone number or email
  isVerified,
  onVerifyPress,
  disabled = false
}) => {
  const getIcon = () => {
    if (isVerified) {
      return <MaterialIcons name="verified" size={20} color="#10B981" />;
    }
    return type === 'mobile' 
      ? <MaterialIcons name="phone-android" size={20} color="#6B7280" />
      : <MaterialIcons name="email" size={20} color="#6B7280" />;
  };

  const getStatusText = () => {
    if (isVerified) {
      return type === 'mobile' ? 'Mobile Verified' : 'Email Verified';
    }
    return type === 'mobile' ? 'Verify Mobile' : 'Verify Email';
  };

  const getStatusColor = () => {
    return isVerified ? '#10B981' : '#6B7280';
  };

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        {getIcon()}
        <View style={styles.textContainer}>
          <Text style={styles.value}>{value}</Text>
          <Text style={[styles.status, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>
      </View>
      
      {!isVerified && (
        <TouchableOpacity
          style={[
            styles.verifyButton,
            disabled && styles.verifyButtonDisabled
          ]}
          onPress={onVerifyPress}
          disabled={disabled}
        >
          <Text style={[
            styles.verifyButtonText,
            disabled && styles.verifyButtonTextDisabled
          ]}>
            Verify
          </Text>
        </TouchableOpacity>
      )}
      
      {isVerified && (
        <View style={styles.verifiedBadge}>
          <MaterialIcons name="check" size={16} color="#fff" />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textContainer: {
    marginLeft: 12,
    flex: 1,
  },
  value: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1F2937',
    marginBottom: 2,
  },
  status: {
    fontSize: 12,
    fontWeight: '500',
  },
  verifyButton: {
    backgroundColor: Colors.PRIMARY,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  verifyButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  verifyButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  verifyButtonTextDisabled: {
    color: '#E5E7EB',
  },
  verifiedBadge: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default VerificationStatus;
