import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Dimensions,
    FlatList,
    Modal,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';

// Simple industry list
const INDUSTRIES = [
  { code: 'agriculture', label: 'Agriculture' },
  { code: 'automotive', label: 'Automotive' },
  { code: 'biotechnology', label: 'Biotechnology' },
  { code: 'construction', label: 'Construction' },
  { code: 'cybersecurity', label: 'Cybersecurity' },
  { code: 'data_analytics', label: 'Data Analytics' },
  { code: 'design', label: 'Design' },
  { code: 'education', label: 'Education' },
  { code: 'energy', label: 'Energy' },
  { code: 'environmental', label: 'Environmental' },
  { code: 'fashion', label: 'Fashion' },
  { code: 'finance', label: 'Finance' },
  { code: 'healthcare', label: 'Healthcare' },
  { code: 'hospitality', label: 'Hospitality' },
  { code: 'information_technology', label: 'Information Technology' },
  { code: 'legal', label: 'Legal' },
  { code: 'legal_services', label: 'Legal Services' },
  { code: 'logistics', label: 'Logistics' },
  { code: 'manufacturing', label: 'Manufacturing' },
  { code: 'media', label: 'Media' },
  { code: 'retail', label: 'Retail' },
  { code: 'retail_sales', label: 'Retail and Sales' },
  { code: 'technology', label: 'Technology' },
  { code: 'telecom', label: 'Telecom' },
  { code: 'telecommunications', label: 'Telecommunications' },
  { code: 'travel', label: 'Travel' },
].sort((a, b) => a.label.localeCompare(b.label));

const { width, height } = Dimensions.get('window');

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const IndustryDropdown = ({
  value,
  onSelect,
  placeholder = "Select Industry",
  style,
  error
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const handleSelect = (option) => {
    onSelect(option.label);
    setIsVisible(false);
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={[
          styles.optionItem,
          value === item.label && styles.selectedOption
        ]}
        onPress={() => handleSelect(item)}
        activeOpacity={0.7}
      >
        <Text style={[
          styles.optionText,
          value === item.label && styles.selectedOptionText
        ]}>
          {item.label}
        </Text>
        {value === item.label && (
          <Ionicons name="checkmark" size={scale(20)} color="#4A90E2" />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.dropdown,
          error && styles.dropdownError,
          style
        ]}
        onPress={() => setIsVisible(true)}
      >
        <Text style={[
          styles.dropdownText,
          !value && styles.placeholderText
        ]}>
          {value || placeholder}
        </Text>
        <Ionicons 
          name="chevron-down" 
          size={scale(20)} 
          color="#666" 
        />
      </TouchableOpacity>

      <Modal
        visible={isVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setIsVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setIsVisible(false)}
        >
          <TouchableOpacity
            style={styles.modalContent}
            activeOpacity={1}
            onPress={() => {}}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Industry</Text>
              <TouchableOpacity
                onPress={() => setIsVisible(false)}
                style={styles.closeButton}
              >
                <Ionicons name="close" size={scale(24)} color="#666" />
              </TouchableOpacity>
            </View>

            {/* Options List */}
            <FlatList
              data={INDUSTRIES}
              renderItem={renderItem}
              keyExtractor={(item) => item.code}
              style={styles.optionsList}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
              ListEmptyComponent={
                <View style={{ padding: 20, alignItems: 'center' }}>
                  <Text style={{ color: '#999' }}>No industries available</Text>
                </View>
              }
            />
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    borderRadius: scale(12),
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(16),
    borderWidth: 1,
    borderColor: '#E9ECEF',
    minHeight: verticalScale(55),
  },
  dropdownError: {
    borderColor: '#DC3545',
  },
  dropdownText: {
    flex: 1,
    fontSize: moderateScale(16),
    color: '#333',
  },
  placeholderText: {
    color: '#999',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    height: height * 0.7,
    paddingBottom: verticalScale(20),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: scale(20),
    paddingVertical: verticalScale(20),
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  modalTitle: {
    fontSize: moderateScale(18),
    fontWeight: 'bold',
    color: '#333',
  },
  closeButton: {
    padding: scale(4),
  },
  optionsList: {
    flex: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(10),
    backgroundColor: '#FFFFFF',
  },
  optionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: verticalScale(15),
    paddingHorizontal: scale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  selectedOption: {
    backgroundColor: '#F0F7FF',
    borderBottomColor: '#4A90E2',
  },
  optionText: {
    flex: 1,
    fontSize: moderateScale(16),
    color: '#333',
  },
  selectedOptionText: {
    color: '#4A90E2',
    fontWeight: '600',
  },
});

export default IndustryDropdown;
