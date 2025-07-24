// Date Picker Component
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Text, TouchableOpacity, View } from 'react-native';

const DatePicker = ({
  label,
  value,
  onDateChange,
  placeholder = 'Select date',
  mode = 'date',
  className = '',
  error,
  maximumDate,
  minimumDate
}) => {
  const [showPicker, setShowPicker] = useState(false);
  const [tempDate, setTempDate] = useState(value ? new Date(value) : new Date());

  const formatDisplayDate = (date) => {
    if (!date) return '';

    if (mode === 'date') {
      return date.toLocaleDateString('en-GB'); // DD/MM/YYYY format
    } else if (mode === 'year') {
      return date.getFullYear().toString();
    }
    return date.toLocaleDateString();
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
    }

    if (selectedDate) {
      setTempDate(selectedDate);
      if (Platform.OS === 'android') {
        // For Android, immediately apply the date
        const formattedDate = mode === 'year'
          ? selectedDate.getFullYear().toString()
          : selectedDate.toISOString().split('T')[0]; // YYYY-MM-DD format
        onDateChange(formattedDate);
      }
    }
  };

  const handleConfirm = () => {
    const formattedDate = mode === 'year'
      ? tempDate.getFullYear().toString()
      : tempDate.toISOString().split('T')[0]; // YYYY-MM-DD format
    onDateChange(formattedDate);
    setShowPicker(false);
  };

  const handleCancel = () => {
    setTempDate(value ? new Date(value) : new Date());
    setShowPicker(false);
  };

  const displayValue = value ? formatDisplayDate(new Date(value)) : '';

  return (
    <View className={`mb-4 ${className}`}>
      {label && (
        <Text className="text-sm font-medium text-gray-700 mb-2">{label}</Text>
      )}

      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        className={`border rounded-lg px-4 py-3 flex-row items-center justify-between ${
          error ? 'border-red-500' : 'border-gray-300'
        }`}
      >
        <Text className={`${displayValue ? 'text-gray-900' : 'text-gray-500'}`}>
          {displayValue || placeholder}
        </Text>
        <Ionicons name="calendar-outline" size={20} color="#6B7280" />
      </TouchableOpacity>

      {error && (
        <Text className="text-red-500 text-sm mt-1">{error}</Text>
      )}

      {/* iOS Modal */}
      {Platform.OS === 'ios' && (
        <Modal
          visible={showPicker}
          transparent={true}
          animationType="slide"
        >
          <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white rounded-t-xl">
              {/* Header */}
              <View className="flex-row items-center justify-between p-4 border-b border-gray-200">
                <TouchableOpacity onPress={handleCancel}>
                  <Text className="text-blue-600 font-medium">Cancel</Text>
                </TouchableOpacity>
                <Text className="font-semibold text-gray-900">
                  {label || 'Select Date'}
                </Text>
                <TouchableOpacity onPress={handleConfirm}>
                  <Text className="text-blue-600 font-medium">Done</Text>
                </TouchableOpacity>
              </View>

              {/* Date Picker */}
              <DateTimePicker
                value={tempDate}
                mode={mode === 'year' ? 'date' : mode}
                display="spinner"
                onChange={handleDateChange}
                maximumDate={maximumDate}
                minimumDate={minimumDate}
                style={{ height: 200 }}
              />
            </View>
          </View>
        </Modal>
      )}

      {/* Android Date Picker */}
      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={tempDate}
          mode={mode === 'year' ? 'date' : mode}
          display="default"
          onChange={handleDateChange}
          maximumDate={maximumDate}
          minimumDate={minimumDate}
        />
      )}
    </View>
  );
};

export default DatePicker;
