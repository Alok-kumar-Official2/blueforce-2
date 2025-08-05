// File Upload Utility
import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';

// File size limits (in bytes)
const MAX_FILE_SIZE = {
  IMAGE: 5 * 1024 * 1024, // 5MB
  LOGO: 2 * 1024 * 1024, // 2MB for company logos
  DOCUMENT: 10 * 1024 * 1024, // 10MB
};

// Allowed file types
const ALLOWED_TYPES = {
  IMAGE: ['image/jpeg', 'image/jpg', 'image/png'],
  DOCUMENT: ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'],
};

/**
 * Pick an image from gallery or camera
 */
export const pickImage = async (options = {}) => {
  try {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload images.');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: options.aspect || [1, 1],
      quality: options.quality || 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      
      // Check file size
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE.IMAGE) {
        Alert.alert('File Too Large', 'Please select an image smaller than 5MB.');
        return null;
      }

      return {
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || `image_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
      };
    }

    return null;
  } catch (error) {
    console.error('Error picking image:', error);
    Alert.alert('Error', 'Failed to pick image. Please try again.');
    return null;
  }
};

/**
 * Take a photo with camera
 */
export const takePhoto = async (options = {}) => {
  try {
    // Request permissions
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera permissions to take photos.');
      return null;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: options.aspect || [1, 1],
      quality: options.quality || 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      
      return {
        uri: asset.uri,
        type: 'image/jpeg',
        name: `photo_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
      };
    }

    return null;
  } catch (error) {
    console.error('Error taking photo:', error);
    Alert.alert('Error', 'Failed to take photo. Please try again.');
    return null;
  }
};

/**
 * Pick a document (PDF, images)
 */
export const pickDocument = async (type = 'DOCUMENT') => {
  try {
    const allowedTypes = type === 'IMAGE' ? ALLOWED_TYPES.IMAGE : ALLOWED_TYPES.DOCUMENT;
    const maxSize = type === 'IMAGE' ? MAX_FILE_SIZE.IMAGE : MAX_FILE_SIZE.DOCUMENT;

    const result = await DocumentPicker.getDocumentAsync({
      type: allowedTypes,
      copyToCacheDirectory: true,
      multiple: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      
      // Check file size
      if (asset.size > maxSize) {
        const maxSizeMB = maxSize / (1024 * 1024);
        Alert.alert('File Too Large', `Please select a file smaller than ${maxSizeMB}MB.`);
        return null;
      }

      // Check file type
      if (!allowedTypes.includes(asset.mimeType)) {
        Alert.alert('Invalid File Type', 'Please select a valid file type.');
        return null;
      }

      return {
        uri: asset.uri,
        type: asset.mimeType,
        name: asset.name,
        size: asset.size,
      };
    }

    return null;
  } catch (error) {
    console.error('Error picking document:', error);
    Alert.alert('Error', 'Failed to pick document. Please try again.');
    return null;
  }
};

/**
 * Pick a company logo image with 2MB limit
 */
export const pickCompanyLogo = async (options = {}) => {
  try {
    // Request permissions
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Please grant camera roll permissions to upload images.');
      return null;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: options.aspect || [1, 1],
      quality: options.quality || 0.8,
      base64: false,
    });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];

      // Check file size (2MB limit for logos)
      if (asset.fileSize && asset.fileSize > MAX_FILE_SIZE.LOGO) {
        Alert.alert('File Too Large', 'Please select a logo smaller than 2MB.');
        return null;
      }

      return {
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || `company-logo_${Date.now()}.jpg`,
        size: asset.fileSize || 0,
      };
    }

    return null;
  } catch (error) {
    console.error('Error picking company logo:', error);
    Alert.alert('Error', 'Failed to pick logo. Please try again.');
    return null;
  }
};

/**
 * Show image picker options (Gallery or Camera)
 */
export const showImagePickerOptions = (onImageSelected, options = {}) => {
  Alert.alert(
    'Select Image',
    'Choose an option to select your image',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Camera',
        onPress: async () => {
          const image = await takePhoto(options);
          if (image) onImageSelected(image);
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          const image = await pickImage(options);
          if (image) onImageSelected(image);
        },
      },
    ]
  );
};

/**
 * Show company logo picker options (Gallery or Camera) with 2MB limit
 */
export const showCompanyLogoPickerOptions = (onImageSelected, options = {}) => {
  Alert.alert(
    'Select Company Logo',
    'Choose an option to select your company logo (max 2MB)',
    [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Camera',
        onPress: async () => {
          const image = await takePhoto({ ...options, maxSize: MAX_FILE_SIZE.LOGO });
          if (image) {
            // Check size for camera photos too
            if (image.size > MAX_FILE_SIZE.LOGO) {
              Alert.alert('File Too Large', 'Please take a smaller photo or reduce quality.');
              return;
            }
            onImageSelected(image);
          }
        },
      },
      {
        text: 'Gallery',
        onPress: async () => {
          const image = await pickCompanyLogo(options);
          if (image) onImageSelected(image);
        },
      },
    ]
  );
};

/**
 * Format file size for display
 */
export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Get file extension from filename
 */
export const getFileExtension = (filename) => {
  return filename.split('.').pop()?.toLowerCase() || '';
};

/**
 * Check if file is an image
 */
export const isImageFile = (mimeType) => {
  return ALLOWED_TYPES.IMAGE.includes(mimeType);
};
