import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Base dimensions for scaling (iPhone 11 Pro dimensions)
const BASE_WIDTH = 375;
const BASE_HEIGHT = 812;

/**
 * Responsive scaling function for width-based scaling
 * @param {number} size - The size to scale
 * @returns {number} - The scaled size
 */
export const scale = (size) => {
  const scaleFactor = width / BASE_WIDTH;
  return Math.round(size * scaleFactor);
};

/**
 * Responsive scaling function for height-based scaling
 * @param {number} size - The size to scale
 * @returns {number} - The scaled size
 */
export const verticalScale = (size) => {
  const scaleFactor = height / BASE_HEIGHT;
  // Limit vertical scaling to prevent excessive spacing on tall devices
  const limitedScale = Math.min(scaleFactor, 1.2);
  return Math.round(size * limitedScale);
};

/**
 * Moderate scaling function that combines both width and height scaling
 * @param {number} size - The size to scale
 * @param {number} factor - The scaling factor (0-1, default 0.5)
 * @returns {number} - The moderately scaled size
 */
export const moderateScale = (size, factor = 0.5) => {
  const scaled = scale(size);
  return Math.round(size + (scaled - size) * factor);
};

/**
 * Get device dimensions
 * @returns {object} - Object containing width and height
 */
export const getDeviceDimensions = () => ({
  width,
  height,
});

/**
 * Check if device is tablet based on screen size
 * @returns {boolean} - True if device is tablet
 */
export const isTablet = () => {
  const aspectRatio = height / width;
  return width >= 768 && aspectRatio < 1.6;
};

/**
 * Get responsive font size based on device size
 * @param {number} size - Base font size
 * @returns {number} - Responsive font size
 */
export const responsiveFontSize = (size) => {
  if (isTablet()) {
    return moderateScale(size, 0.3);
  }
  return moderateScale(size, 0.2);
};

/**
 * Get responsive spacing based on device size
 * @param {number} spacing - Base spacing
 * @returns {number} - Responsive spacing
 */
export const responsiveSpacing = (spacing) => {
  return scale(spacing);
};

export default {
  scale,
  verticalScale,
  moderateScale,
  getDeviceDimensions,
  isTablet,
  responsiveFontSize,
  responsiveSpacing,
};
