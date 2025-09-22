import { StyleSheet } from 'react-native';
import { Colors } from '../../assets/Colors';

// Basic spacing values
const spacing = {
  0: 0, 1: 4, 2: 8, 3: 12, 4: 16, 5: 20, 6: 24, 8: 32, 10: 40, 12: 48, 16: 64, 20: 80, 24: 96, 32: 128
};

// Basic text styles
const textStyles = {
  h1: { fontSize: 32, fontWeight: 'bold', color: '#1F2937' },
  h2: { fontSize: 24, fontWeight: 'bold', color: '#1F2937' },
  h3: { fontSize: 20, fontWeight: '600', color: '#1F2937' },
  body: { fontSize: 16, color: '#374151' },
  caption: { fontSize: 12, color: '#6B7280' },
  button: { fontSize: 16, fontWeight: '600', color: '#fff' },
};

// Common component styles that are reused across the app
export const commonStyles = StyleSheet.create({
  // Container styles
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    paddingTop: 0,
  },
  
  // Card styles
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 12,
  },
  
  // Header styles
  profileHeader: {
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 20,
    alignItems: 'center',
    marginBottom: 0,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginLeft: 8,
  },
  
  // Avatar styles
  avatarContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarText: {
    color: '#fff',
    fontSize: 28,
    fontWeight: 'bold',
  },
  avatarPlaceholder: {
    width: '100%',
    height: '100%',
    borderRadius: 35,
    backgroundColor: Colors.PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  
  // Button styles
  primaryButton: {
    backgroundColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: Colors.PRIMARY,
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: Colors.PRIMARY,
    fontSize: 16,
    fontWeight: '600',
  },
  
  // Input styles
  input: {
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
    marginBottom: 8,
  },
  
  // Modal styles
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 16,
    textAlign: 'center',
  },
  
  // List styles
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  listItemText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 12,
  },
  
  // Badge styles
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '500',
  },
  
  // Status styles
  statusSuccess: {
    backgroundColor: '#D1FAE5',
    color: '#065F46',
  },
  statusWarning: {
    backgroundColor: '#FEF3C7',
    color: '#92400E',
  },
  statusError: {
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
  },
  statusInfo: {
    backgroundColor: '#DBEAFE',
    color: '#1E40AF',
  },
  
  // Text styles
  heading1: textStyles.h1,
  heading2: textStyles.h2,
  heading3: textStyles.h3,
  bodyText: textStyles.body,
  captionText: textStyles.caption,
  
  // Layout styles
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flexDirection: 'column',
  },
  spaceBetween: {
    justifyContent: 'space-between',
  },
  center: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Spacing utilities
  marginBottom8: { marginBottom: spacing[2] },
  marginBottom16: { marginBottom: spacing[4] },
  marginBottom24: { marginBottom: spacing[6] },
  paddingHorizontal16: { paddingHorizontal: spacing[4] },
  paddingVertical12: { paddingVertical: spacing[3] },

  // Auth Screen Styles
  authContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  authScrollView: {
    flex: 1,
  },
  authScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
  },
  authHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    gap: 15,
  },
  authBackButton: {
    padding: 8,
  },
  authContent: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 40,
  },
  authTitle: {
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    textAlign: 'center',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
    textAlign: 'center',
    marginBottom: 40,
    lineHeight: 24,
  },
  authFormContainer: {
    gap: 20,
  },
  authButton: {
    marginTop: 10,
  },

  // Logo and Company Name Styles
  logoContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  companyName: {
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    fontWeight: '700',
    color: '#000000',
    letterSpacing: 2,
    textAlign: 'center',
    marginTop: 8,
  },
  logoWithNameContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },

  // Form specific styles
  formRow: {
    flexDirection: 'row',
    gap: 12,
  },
  formField: {
    flex: 1,
  },
  blackButton: {
    backgroundColor: '#000000',
    marginBottom: 20,
  },
  linkContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 8,
  },
  linkText: {
    fontSize: 14,
    fontFamily: 'Poppins-Regular',
    color: '#666666',
  },
  
  // Shadow styles
  shadowSm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  shadowMd: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  shadowLg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
});

// Component-specific style generators
export const createCardStyle = (customStyles = {}) => ({
  ...commonStyles.card,
  ...customStyles,
});

export const createButtonStyle = (variant = 'primary', customStyles = {}) => {
  const baseStyle = variant === 'primary' ? commonStyles.primaryButton : commonStyles.secondaryButton;
  return {
    ...baseStyle,
    ...customStyles,
  };
};

export const createInputStyle = (customStyles = {}) => ({
  ...commonStyles.input,
  ...customStyles,
});

// Utility functions for dynamic styles
export const getStatusStyle = (status) => {
  switch (status) {
    case 'success':
    case 'uploaded':
    case 'verified':
      return commonStyles.statusSuccess;
    case 'warning':
    case 'pending':
      return commonStyles.statusWarning;
    case 'error':
    case 'failed':
      return commonStyles.statusError;
    default:
      return commonStyles.statusInfo;
  }
};

export const getBadgeStyle = (status) => ({
  ...commonStyles.badge,
  ...getStatusStyle(status),
});

// Export everything
export default {
  commonStyles,
  createCardStyle,
  createButtonStyle,
  createInputStyle,
  getStatusStyle,
  getBadgeStyle,
};
