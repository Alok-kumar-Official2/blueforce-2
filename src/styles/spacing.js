// Spacing system for the application
export const spacing = {
  // Base spacing unit (4px)
  unit: 4,
  
  // Spacing scale
  0: 0,
  1: 4,    // 0.25rem
  2: 8,    // 0.5rem
  3: 12,   // 0.75rem
  4: 16,   // 1rem
  5: 20,   // 1.25rem
  6: 24,   // 1.5rem
  8: 32,   // 2rem
  10: 40,  // 2.5rem
  12: 48,  // 3rem
  16: 64,  // 4rem
  20: 80,  // 5rem
  24: 96,  // 6rem
  32: 128, // 8rem
  40: 160, // 10rem
  48: 192, // 12rem
  56: 224, // 14rem
  64: 256, // 16rem
};

// Named spacing values for semantic use
export const namedSpacing = {
  // Micro spacing
  xs: spacing[1],    // 4px
  sm: spacing[2],    // 8px
  md: spacing[4],    // 16px
  lg: spacing[6],    // 24px
  xl: spacing[8],    // 32px
  xxl: spacing[12],  // 48px
  
  // Component spacing
  buttonPadding: spacing[3],      // 12px
  inputPadding: spacing[4],       // 16px
  cardPadding: spacing[6],        // 24px
  screenPadding: spacing[4],      // 16px
  sectionSpacing: spacing[8],     // 32px
  
  // Layout spacing
  headerHeight: 56,
  tabBarHeight: 60,
  bottomSafeArea: 34, // iPhone X and newer
  statusBarHeight: 44,
  
  // Border radius
  borderRadius: {
    none: 0,
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 24,
    full: 9999,
  },
  
  // Icon sizes
  iconSize: {
    xs: 12,
    sm: 16,
    md: 20,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  
  // Avatar sizes
  avatarSize: {
    xs: 24,
    sm: 32,
    md: 40,
    lg: 48,
    xl: 64,
    xxl: 96,
  },
  
  // Button heights
  buttonHeight: {
    sm: 32,
    md: 40,
    lg: 48,
    xl: 56,
  },
  
  // Input heights
  inputHeight: {
    sm: 32,
    md: 40,
    lg: 48,
  },
};

// Margin and padding utilities
export const marginUtils = {
  m: (value) => ({ margin: spacing[value] || value }),
  mt: (value) => ({ marginTop: spacing[value] || value }),
  mr: (value) => ({ marginRight: spacing[value] || value }),
  mb: (value) => ({ marginBottom: spacing[value] || value }),
  ml: (value) => ({ marginLeft: spacing[value] || value }),
  mx: (value) => ({ 
    marginLeft: spacing[value] || value, 
    marginRight: spacing[value] || value 
  }),
  my: (value) => ({ 
    marginTop: spacing[value] || value, 
    marginBottom: spacing[value] || value 
  }),
};

export const paddingUtils = {
  p: (value) => ({ padding: spacing[value] || value }),
  pt: (value) => ({ paddingTop: spacing[value] || value }),
  pr: (value) => ({ paddingRight: spacing[value] || value }),
  pb: (value) => ({ paddingBottom: spacing[value] || value }),
  pl: (value) => ({ paddingLeft: spacing[value] || value }),
  px: (value) => ({ 
    paddingLeft: spacing[value] || value, 
    paddingRight: spacing[value] || value 
  }),
  py: (value) => ({ 
    paddingTop: spacing[value] || value, 
    paddingBottom: spacing[value] || value 
  }),
};

// Layout utilities
export const layoutUtils = {
  // Flexbox utilities
  flex: {
    row: { flexDirection: 'row' },
    column: { flexDirection: 'column' },
    center: { 
      justifyContent: 'center', 
      alignItems: 'center' 
    },
    centerX: { alignItems: 'center' },
    centerY: { justifyContent: 'center' },
    spaceBetween: { justifyContent: 'space-between' },
    spaceAround: { justifyContent: 'space-around' },
    spaceEvenly: { justifyContent: 'space-evenly' },
    wrap: { flexWrap: 'wrap' },
  },
  
  // Position utilities
  position: {
    absolute: { position: 'absolute' },
    relative: { position: 'relative' },
  },
  
  // Size utilities
  size: {
    full: { width: '100%', height: '100%' },
    fullWidth: { width: '100%' },
    fullHeight: { height: '100%' },
  },
};

// Utility function to get spacing value
export const getSpacing = (value) => {
  return spacing[value] || value;
};

// Utility function to create consistent spacing
export const createSpacing = (multiplier = 1) => {
  return spacing.unit * multiplier;
};

export default {
  spacing,
  namedSpacing,
  marginUtils,
  paddingUtils,
  layoutUtils,
  getSpacing,
  createSpacing,
};
