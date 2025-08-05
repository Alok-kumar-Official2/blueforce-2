import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { moderateScale, scale, verticalScale } from '../../utils/scaling';

const CustomDateTimePicker = ({
  label,
  value,
  onChange,
  mode = 'date', // 'date', 'time', 'datetime'
  placeholder = 'Select date',
  error,
  required = false,
  disabled = false,
  minimumDate,
  maximumDate,
  format = 'YYYY-MM-DD', // For date formatting
}) => {
  const [show, setShow] = useState(false);

  const formatDate = (date) => {
    if (!date) return '';
    
    const d = new Date(date);
    
    switch (format) {
      case 'YYYY-MM-DD':
        return d.toISOString().split('T')[0];
      case 'DD/MM/YYYY':
        return d.toLocaleDateString('en-GB');
      case 'MM/DD/YYYY':
        return d.toLocaleDateString('en-US');
      case 'DD-MM-YYYY':
        return d.toLocaleDateString('en-GB').replace(/\//g, '-');
      case 'ISO':
        return d.toISOString();
      case 'datetime-local':
        // Format for datetime-local input: YYYY-MM-DDTHH:mm
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${year}-${month}-${day}T${hours}:${minutes}`;
      case 'time':
        return d.toLocaleTimeString('en-US', { 
          hour: '2-digit', 
          minute: '2-digit',
          hour12: false 
        });
      default:
        return d.toLocaleDateString();
    }
  };

  const getDisplayText = () => {
    if (!value) return placeholder;
    return formatDate(value);
  };

  const handleDateChange = (event, selectedDate) => {
    console.log('DateTimePicker handleDateChange called:', {
      event: event ? { type: event.type, nativeEvent: event.nativeEvent } : 'null/undefined',
      selectedDate: selectedDate ? selectedDate.toISOString() : 'null/undefined',
      mode: mode,
      platform: Platform.OS
    });

    // Always hide picker on Android
    if (Platform.OS === 'android') {
      setShow(false);
    }

    // For iOS, we need to handle it differently for datetime mode
    if (Platform.OS === 'ios' && mode === 'datetime') {
      // On iOS datetime mode, we always get a selectedDate, so just use it
      if (selectedDate) {
        try {
          onChange(selectedDate);
        } catch (error) {
          console.error('Error in onChange callback (iOS datetime):', error);
        }
      }
      return;
    }

    // Only proceed if we have a valid selectedDate
    if (!selectedDate) {
      console.log('No selectedDate, returning early');
      return;
    }

    // For Android or other modes, check if dismissed
    let wasDismissed = false;

    // Don't check event.type for datetime mode as it seems to cause issues
    if (mode !== 'datetime') {
      try {
        // Safely check if event exists and has type property
        if (event && typeof event === 'object' && 'type' in event) {
          wasDismissed = event.type === 'dismissed' || event.type === 'neutralButtonPressed';
        }
      } catch (error) {
        console.log('Event check error (safe to ignore):', error);
        wasDismissed = false;
      }
    }

    // Only call onChange if the picker wasn't dismissed
    if (!wasDismissed) {
      try {
        onChange(selectedDate);
      } catch (error) {
        console.error('Error in onChange callback:', error);
      }
    }
  };

  const showDatePicker = () => {
    if (!disabled) {
      setShow(true);
    }
  };

  const getDateTimePickerMode = () => {
    switch (mode) {
      case 'datetime':
        return 'datetime';
      case 'time':
        return 'time';
      default:
        return 'date';
    }
  };

  return (
    <View style={styles.container}>
      {label && (
        <Text style={styles.label}>
          {label} {required && <Text style={styles.required}>*</Text>}
        </Text>
      )}
      
      <TouchableOpacity
        style={[
          styles.dateInput,
          error && styles.dateInputError,
          disabled && styles.dateInputDisabled,
        ]}
        onPress={showDatePicker}
        activeOpacity={0.7}
        disabled={disabled}
      >
        <Text
          style={[
            styles.dateText,
            !value && styles.placeholderText,
            disabled && styles.disabledText,
          ]}
        >
          {getDisplayText()}
        </Text>
        <Ionicons
          name={mode === 'time' ? 'time-outline' : 'calendar-outline'}
          size={20}
          color={disabled ? '#ccc' : '#666'}
        />
      </TouchableOpacity>

      {error && <Text style={styles.errorText}>{error}</Text>}

      {show && (
        <DateTimePicker
          value={(() => {
            try {
              // Ensure we always have a valid Date object
              if (value && value instanceof Date && !isNaN(value.getTime())) {
                return value;
              }
              return new Date();
            } catch (error) {
              console.error('Error with date value:', error);
              return new Date();
            }
          })()}
          mode={getDateTimePickerMode()}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
          style={Platform.OS === 'ios' ? styles.iosDatePicker : undefined}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: verticalScale(16),
  },
  label: {
    fontSize: moderateScale(14),
    fontWeight: '500',
    color: '#333',
    marginBottom: verticalScale(6),
  },
  required: {
    color: '#DC3545',
  },
  dateInput: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: '#E9ECEF',
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: verticalScale(12),
    backgroundColor: '#F8F9FA',
    minHeight: verticalScale(48),
  },
  dateInputError: {
    borderColor: '#DC3545',
  },
  dateInputDisabled: {
    backgroundColor: '#f5f5f5',
    opacity: 0.6,
  },
  dateText: {
    flex: 1,
    fontSize: moderateScale(14),
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  disabledText: {
    color: '#999',
  },
  errorText: {
    color: '#DC3545',
    fontSize: moderateScale(12),
    marginTop: verticalScale(4),
  },
  iosDatePicker: {
    backgroundColor: '#fff',
  },
});

export default CustomDateTimePicker;
