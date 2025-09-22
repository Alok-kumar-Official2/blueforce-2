/**
 * BlueForce Theme Configuration
 * 
 * Centralized theme configuration matching your brand guidelines
 * Features:
 * - Consistent colors
 * - Typography scales
 * - Spacing system
 * - Component styles
 */

export const COLORS = {
  // Primary Colors
  BLACK: '#000000',
  WHITE: '#FFFFFF',
  BLUE: '#007AFF',
  BLUE_HOVER: '#0056CC',
  
  // Gray Scale
  GRAY_50: '#F9F9F9',
  GRAY_100: '#F5F5F5',
  GRAY_200: '#E5E5E5',
  GRAY_300: '#D1D1D1',
  GRAY_400: '#A3A3A3',
  GRAY_500: '#737373',
  GRAY_600: '#525252',
  GRAY_700: '#404040',
  GRAY_800: '#262626',
  GRAY_900: '#171717',
  
  // Status Colors
  SUCCESS: '#10B981',
  WARNING: '#F59E0B',
  ERROR: '#EF4444',
  INFO: '#3B82F6',
  
  // Transparent
  TRANSPARENT: 'transparent',
  
  // Overlay
  OVERLAY: 'rgba(0, 0, 0, 0.5)',
  OVERLAY_LIGHT: 'rgba(0, 0, 0, 0.3)',
};

export const FONTS = {
  // Font Families
  POPPINS_LIGHT: 'Poppins-Light',
  POPPINS_REGULAR: 'Poppins-Regular',
  POPPINS_MEDIUM: 'Poppins-Medium',
  POPPINS_SEMIBOLD: 'Poppins-SemiBold',
  POPPINS_BOLD: 'Poppins-Bold',
  
  // Font Sizes
  SIZES: {
    XS: 10,
    SM: 12,
    BASE: 14,
    LG: 16,
    XL: 18,
    '2XL': 20,
    '3XL': 24,
    '4XL': 28,
    '5XL': 32,
    '6XL': 36,
    '7XL': 48,
    '8XL': 64,
  },
  
  // Line Heights
  LINE_HEIGHTS: {
    TIGHT: 1.2,
    NORMAL: 1.4,
    RELAXED: 1.6,
    LOOSE: 1.8,
  },
  
  // Letter Spacing
  LETTER_SPACING: {
    TIGHT: -0.5,
    NORMAL: 0,
    WIDE: 0.5,
    WIDER: 1,
    WIDEST: 2,
  },
};

export const SPACING = {
  XS: 4,
  SM: 8,
  MD: 12,
  LG: 16,
  XL: 20,
  '2XL': 24,
  '3XL': 32,
  '4XL': 40,
  '5XL': 48,
  '6XL': 64,
  '7XL': 80,
  '8XL': 96,
};

export const BORDER_RADIUS = {
  NONE: 0,
  SM: 4,
  MD: 6,
  LG: 8,
  XL: 12,
  '2XL': 16,
  '3XL': 24,
  FULL: 9999,
};

export const SHADOWS = {
  NONE: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  SM: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  MD: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  LG: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
  },
  XL: {
    shadowColor: COLORS.BLACK,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 16,
  },
};

export const COMPONENT_STYLES = {
  // Button Styles
  BUTTON: {
    PRIMARY: {
      backgroundColor: COLORS.BLACK,
      borderColor: COLORS.BLACK,
    },
    PRIMARY_HOVER: {
      backgroundColor: COLORS.BLUE,
      borderColor: COLORS.BLUE,
    },
    SECONDARY: {
      backgroundColor: COLORS.WHITE,
      borderColor: COLORS.GRAY_200,
    },
    SECONDARY_HOVER: {
      backgroundColor: COLORS.GRAY_50,
      borderColor: COLORS.GRAY_300,
    },
  },
  
  // Input Styles
  INPUT: {
    DEFAULT: {
      backgroundColor: COLORS.WHITE,
      borderColor: COLORS.GRAY_200,
    },
    FOCUSED: {
      backgroundColor: COLORS.WHITE,
      borderColor: COLORS.BLUE,
    },
    ERROR: {
      backgroundColor: COLORS.WHITE,
      borderColor: COLORS.ERROR,
    },
    DISABLED: {
      backgroundColor: COLORS.GRAY_50,
      borderColor: COLORS.GRAY_200,
    },
  },
};

export const LAYOUT = {
  // Container Padding
  CONTAINER_PADDING: SPACING.LG,
  
  // Screen Padding
  SCREEN_PADDING: SPACING.LG,
  
  // Section Spacing
  SECTION_SPACING: SPACING['3XL'],
  
  // Component Spacing
  COMPONENT_SPACING: SPACING.LG,
};

// Export default theme object
export default {
  COLORS,
  FONTS,
  SPACING,
  BORDER_RADIUS,
  SHADOWS,
  COMPONENT_STYLES,
  LAYOUT,
};
