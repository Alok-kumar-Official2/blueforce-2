import * as Font from 'expo-font';

/**
 * BlueForce Font Loading Utility
 * 
 * Handles loading of Poppins fonts for the application
 * Since we're using Google Fonts via CSS import in global.css,
 * this utility provides fallback font names and ensures consistency
 */

export const FONT_FAMILIES = {
  POPPINS_LIGHT: 'Poppins_300Light',
  POPPINS_REGULAR: 'Poppins_400Regular',
  POPPINS_MEDIUM: 'Poppins_500Medium',
  POPPINS_SEMIBOLD: 'Poppins_600SemiBold',
  POPPINS_BOLD: 'Poppins_700Bold',
};

// Fallback fonts for different platforms
export const getFontFamily = (weight = 'regular') => {
  const fontMap = {
    light: 'Poppins-Light',
    regular: 'Poppins-Regular',
    medium: 'Poppins-Medium',
    semibold: 'Poppins-SemiBold',
    bold: 'Poppins-Bold',
  };

  return fontMap[weight] || fontMap.regular;
};

// Font loading function (if needed for custom fonts)
export const loadFonts = async () => {
  try {
    // For now, we're using Google Fonts via CSS import
    // If you want to use local font files, uncomment and modify below:
    
    /*
    await Font.loadAsync({
      'Poppins-Light': require('../../assets/fonts/Poppins-Light.ttf'),
      'Poppins-Regular': require('../../assets/fonts/Poppins-Regular.ttf'),
      'Poppins-Medium': require('../../assets/fonts/Poppins-Medium.ttf'),
      'Poppins-SemiBold': require('../../assets/fonts/Poppins-SemiBold.ttf'),
      'Poppins-Bold': require('../../assets/fonts/Poppins-Bold.ttf'),
    });
    */
    
    return true;
  } catch (error) {
    console.warn('Font loading failed:', error);
    return false;
  }
};

export default {
  FONT_FAMILIES,
  getFontFamily,
  loadFonts,
};
