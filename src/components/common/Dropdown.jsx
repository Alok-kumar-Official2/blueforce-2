import { MaterialIcons } from '@expo/vector-icons';
import { useRef, useState } from 'react';
import {
  Animated,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { COLORS } from '../../../constant/colors';

const Dropdown = ({ 
  value, 
  options = [], 
  onSelect, 
  placeholder = "Select option",
  disabled = false 
}) => {
  const [visible, setVisible] = useState(false);
  const [dropdownTop, setDropdownTop] = useState(0);
  const [dropdownLeft, setDropdownLeft] = useState(0);
  const [dropdownWidth, setDropdownWidth] = useState(0);
  const animatedHeight = useRef(new Animated.Value(0)).current;
  const buttonRef = useRef();

  const toggleDropdown = () => {
    if (disabled) return;
    
    if (visible) {
      setVisible(false);
      Animated.timing(animatedHeight, {
        toValue: 0,
        duration: 200,
        useNativeDriver: false,
      }).start();
    } else {
      buttonRef.current?.measure((fx, fy, width, height, px, py) => {
        setDropdownTop(py + height + 5);
        setDropdownLeft(px);
        setDropdownWidth(width);
      });
      setVisible(true);
      Animated.timing(animatedHeight, {
        toValue: options.length * 50,
        duration: 200,
        useNativeDriver: false,
      }).start();
    }
  };

  const selectOption = (option) => {
    onSelect(option.value);
    setVisible(false);
    Animated.timing(animatedHeight, {
      toValue: 0,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const renderDropdown = () => {
    if (!visible) return null;

    return (
      <Modal transparent visible={visible} onRequestClose={() => setVisible(false)}>
        <TouchableOpacity 
          style={styles.overlay} 
          activeOpacity={1} 
          onPress={() => setVisible(false)}
        >
          <Animated.View 
            style={[
              styles.dropdown,
              {
                top: dropdownTop,
                left: dropdownLeft,
                width: dropdownWidth,
                height: animatedHeight,
              }
            ]}
          >
            {options.map((option, index) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.option,
                  index === options.length - 1 && styles.lastOption
                ]}
                onPress={() => selectOption(option)}
              >
                <Text style={[
                  styles.optionText,
                  option.value === value && styles.selectedOptionText
                ]}>
                  {option.label}
                </Text>
                {option.value === value && (
                  <MaterialIcons 
                    name="check" 
                    size={18} 
                    color={COLORS.primary.black} 
                  />
                )}
              </TouchableOpacity>
            ))}
          </Animated.View>
        </TouchableOpacity>
      </Modal>
    );
  };

  const selectedOption = options.find(option => option.value === value);

  return (
    <View style={styles.container}>
      <TouchableOpacity
        ref={buttonRef}
        style={[
          styles.button,
          disabled && styles.disabledButton,
          visible && styles.buttonOpen
        ]}
        onPress={toggleDropdown}
        disabled={disabled}
      >
        <Text style={[
          styles.buttonText,
          disabled && styles.disabledText
        ]}>
          {selectedOption ? selectedOption.label : placeholder}
        </Text>
        <MaterialIcons 
          name={visible ? "keyboard-arrow-up" : "keyboard-arrow-down"} 
          size={24} 
          color={disabled ? COLORS.text.tertiary : COLORS.text.secondary} 
        />
      </TouchableOpacity>
      {renderDropdown()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: COLORS.border.light,
    borderRadius: 8,
    padding: 12,
    backgroundColor: '#fff',
    minHeight: 48,
  },
  buttonOpen: {
    borderColor: COLORS.primary.black,
  },
  disabledButton: {
    backgroundColor: '#F5F5F5',
    borderColor: '#E0E0E0',
  },
  buttonText: {
    fontSize: 16,
    color: COLORS.text.primary,
    flex: 1,
  },
  disabledText: {
    color: COLORS.text.tertiary,
  },
  overlay: {
    flex: 1,
  },
  dropdown: {
    position: 'absolute',
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border.light,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    minHeight: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  lastOption: {
    borderBottomWidth: 0,
  },
  optionText: {
    fontSize: 16,
    color: COLORS.text.primary,
    flex: 1,
  },
  selectedOptionText: {
    fontWeight: '600',
    color: COLORS.primary.black,
  },
});

export default Dropdown;