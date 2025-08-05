import { useMemo } from 'react';
import { Colors } from '../../assets/Colors';
import { componentStyles, createFormInputStyle, createMenuItemStyle, createStatCardStyle } from '../styles/componentStyles';
import { commonStyles, createButtonStyle, createCardStyle, createInputStyle, getBadgeStyle, getStatusStyle } from '../styles/globalStyles';

/**
 * Custom hook that provides access to all styling utilities
 * This centralizes style access and provides theme-aware styling
 */
export const useStyles = () => {
  // Default theme colors (can be enhanced with ThemeContext later)
  const defaultColors = {
    primary: Colors.PRIMARY,
    secondary: Colors.SECONDARY,
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#1F2937',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#E5E7EB',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  };

  // Memoize styles to prevent unnecessary re-renders
  const styles = useMemo(() => ({
    // Common styles
    common: commonStyles,

    // Component-specific styles
    components: componentStyles,

    // Colors
    colors: defaultColors,

    // Style creators
    card: createCardStyle,
    button: createButtonStyle,
    input: createInputStyle,
    menuItem: createMenuItemStyle,
    formInput: createFormInputStyle,
    statCard: createStatCardStyle,

    // Status utilities
    status: getStatusStyle,
    badge: getBadgeStyle,

    // Theme utilities
    isDark: false, // Default to light theme
  }), []);

  return styles;
};

/**
 * Hook for getting theme-aware colors
 */
export const useColors = () => {
  return {
    primary: Colors.PRIMARY,
    secondary: Colors.SECONDARY,
    background: '#f5f5f5',
    surface: '#ffffff',
    text: '#1F2937',
    textSecondary: '#6B7280',
    textMuted: '#9CA3AF',
    border: '#E5E7EB',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#3B82F6',
  };
};

/**
 * Hook for getting spacing values
 */
export const useSpacing = () => {
  const spacing = { 0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96, 32: 128 };
  return { spacing };
};

/**
 * Hook for getting typography styles
 */
export const useTypography = () => {
  const textStyles = {
    h1: { fontSize: 32, fontWeight: 'bold', color: '#1F2937' },
    h2: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
    h3: { fontSize: 20, fontWeight: '600', color: '#1F2937' },
    body: { fontSize: 16, color: '#374151' },
    caption: { fontSize: 12, color: '#6B7280' },
    button: { fontSize: 16, fontWeight: '600', color: '#fff' },
  };
  return { styles: textStyles };
};

/**
 * Utility function to merge styles safely
 */
export const mergeStyles = (...styles) => {
  return styles.reduce((merged, style) => {
    if (Array.isArray(style)) {
      return [...merged, ...style];
    }
    if (style) {
      return [...merged, style];
    }
    return merged;
  }, []);
};

/**
 * Utility function to create conditional styles
 */
export const conditionalStyle = (condition, trueStyle, falseStyle = {}) => {
  return condition ? trueStyle : falseStyle;
};

/**
 * Utility function to create responsive styles based on screen size
 */
export const createResponsiveStyle = (baseStyle, largeStyle = {}) => {
  // You can add screen size detection logic here
  return {
    ...baseStyle,
    // Add large screen styles if needed
    ...largeStyle,
  };
};

export default useStyles;
