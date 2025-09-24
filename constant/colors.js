// Black/White Professional Theme Colors
export const COLORS = {
  // Main primary color for consistency
  primary: '#000000', // Black as the main brand color

  // Primary Colors - Black & White theme
  colors: {
    black: '#000000',
    white: '#FFFFFF',
    gray50: '#FAFAFA',
    gray100: '#F5F5F5',
    gray200: '#E5E5E5',
    gray300: '#D4D4D4',
    gray400: '#A3A3A3',
    gray500: '#737373',
    gray600: '#525252',
    gray700: '#404040',
    gray800: '#262626',
    gray900: '#171717',
  },

  // Accent Colors (minimal use)
  accent: {
    success: '#10B981', // Green for success states
    warning: '#F59E0B',  // Yellow for warnings
    error: '#EF4444',    // Red for errors
    info: '#3B82F6',     // Blue for info (minimal use)
  },

  // Text Colors
  text: {
    primary: '#000000',     // Black for primary text
    secondary: '#525252',   // Dark gray for secondary text
    tertiary: '#A3A3A3',    // Light gray for tertiary text
    inverse: '#FFFFFF',     // White for text on dark backgrounds
    muted: '#737373',       // Muted gray for subtle text
  },

  // Background Colors
  background: {
    primary: '#FFFFFF',     // White primary background
    secondary: '#FAFAFA',   // Very light gray
    tertiary: '#F5F5F5',    // Light gray
    card: '#FFFFFF',        // Card backgrounds
    overlay: 'rgba(0,0,0,0.5)', // Black overlay
  },

  // Border Colors
  border: '#E5E5E5',       // Light gray border as default
  borders: {
    light: '#E5E5E5',       // Light gray borders
    medium: '#D4D4D4',      // Medium gray borders
    dark: '#A3A3A3',        // Dark gray borders
    black: '#000000',       // Black borders
  },

  // Button Colors
  button: {
    primary: {
      bg: '#000000',
      text: '#FFFFFF',
      hover: '#262626',
    },
    secondary: {
      bg: '#FFFFFF',
      text: '#000000',
      border: '#E5E5E5',
      hover: '#F5F5F5',
    },
    ghost: {
      bg: 'transparent',
      text: '#000000',
      hover: '#F5F5F5',
    }
  },

  // Status Colors
  status: {
    approved: '#10B981',
    pending: '#F59E0B',
    rejected: '#EF4444',
    active: '#10B981',
    inactive: '#A3A3A3',
  }
};

// Helper functions for consistent theming
export const getTextColor = (variant = 'primary') => {
  return COLORS.text[variant] || COLORS.text.primary;
};

export const getBackgroundColor = (variant = 'primary') => {
  return COLORS.background[variant] || COLORS.background.primary;
};

export const getBorderColor = (variant = 'light') => {
  return COLORS.border[variant] || COLORS.border.light;
};

export const getStatusColor = (status) => {
  const statusLower = status?.toLowerCase();
  return COLORS.status[statusLower] || COLORS.status.pending;
};
