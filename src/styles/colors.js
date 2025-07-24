// Color palette for the application
export const colors = {
  // Primary colors
  primary: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6', // Main primary
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
  
  // Secondary colors
  secondary: {
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280', // Main secondary
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
  },
  
  // Success colors
  success: {
    50: '#ECFDF5',
    100: '#D1FAE5',
    200: '#A7F3D0',
    300: '#6EE7B7',
    400: '#34D399',
    500: '#10B981', // Main success
    600: '#059669',
    700: '#047857',
    800: '#065F46',
    900: '#064E3B',
  },
  
  // Warning colors
  warning: {
    50: '#FFFBEB',
    100: '#FEF3C7',
    200: '#FDE68A',
    300: '#FCD34D',
    400: '#FBBF24',
    500: '#F59E0B', // Main warning
    600: '#D97706',
    700: '#B45309',
    800: '#92400E',
    900: '#78350F',
  },
  
  // Error colors
  error: {
    50: '#FEF2F2',
    100: '#FEE2E2',
    200: '#FECACA',
    300: '#FCA5A5',
    400: '#F87171',
    500: '#EF4444', // Main error
    600: '#DC2626',
    700: '#B91C1C',
    800: '#991B1B',
    900: '#7F1D1D',
  },
  
  // Info colors
  info: {
    50: '#EFF6FF',
    100: '#DBEAFE',
    200: '#BFDBFE',
    300: '#93C5FD',
    400: '#60A5FA',
    500: '#3B82F6', // Main info (same as primary)
    600: '#2563EB',
    700: '#1D4ED8',
    800: '#1E40AF',
    900: '#1E3A8A',
  },
  
  // Neutral colors
  neutral: {
    white: '#FFFFFF',
    black: '#000000',
    transparent: 'transparent',
  },
  
  // Background colors
  background: {
    light: '#FFFFFF',
    dark: '#111827',
    surface: '#F9FAFB',
    surfaceDark: '#1F2937',
  },
  
  // Text colors
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
    inverse: '#FFFFFF',
    primaryDark: '#F9FAFB',
    secondaryDark: '#D1D5DB',
    tertiaryDark: '#9CA3AF',
  },
  
  // Border colors
  border: {
    light: '#E5E7EB',
    medium: '#D1D5DB',
    dark: '#9CA3AF',
    darkMode: '#4B5563',
  },
  
  // Shadow colors
  shadow: {
    light: 'rgba(0, 0, 0, 0.05)',
    medium: 'rgba(0, 0, 0, 0.1)',
    dark: 'rgba(0, 0, 0, 0.15)',
  },
};

// Theme-specific color mappings
export const lightTheme = {
  primary: colors.primary[500],
  primaryDark: colors.primary[600],
  secondary: colors.secondary[500],
  background: colors.background.light,
  surface: colors.background.surface,
  card: colors.neutral.white,
  text: colors.text.primary,
  textSecondary: colors.text.secondary,
  border: colors.border.light,
  error: colors.error[500],
  success: colors.success[500],
  warning: colors.warning[500],
  info: colors.info[500],
};

export const darkTheme = {
  primary: colors.primary[400],
  primaryDark: colors.primary[500],
  secondary: colors.secondary[400],
  background: colors.background.dark,
  surface: colors.background.surfaceDark,
  card: colors.secondary[800],
  text: colors.text.primaryDark,
  textSecondary: colors.text.secondaryDark,
  border: colors.border.darkMode,
  error: colors.error[400],
  success: colors.success[400],
  warning: colors.warning[400],
  info: colors.info[400],
};

export default colors;
