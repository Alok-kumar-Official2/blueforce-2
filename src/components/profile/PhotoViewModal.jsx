import { Feather, Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    Dimensions,
    Image,
    Modal,
    ScrollView,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

const PhotoViewModal = ({
  visible,
  onClose,
  imageUri,
  onReplacePhoto,
  showActions = true
}) => {
  const [showControls, setShowControls] = useState(true);
  const [imageScale, setImageScale] = useState(1);

  // Reset state when modal opens
  React.useEffect(() => {
    if (visible) {
      setShowControls(true);
      setImageScale(1);
    }
  }, [visible]);

  // Toggle controls visibility
  const toggleControls = () => {
    setShowControls(!showControls);
  };

  if (!imageUri) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.95)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          {/* Header Controls */}
          {showControls && (
            <View
              style={{
                position: 'absolute',
                top: 20,
                left: 0,
                right: 0,
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingHorizontal: 20,
                zIndex: 10,
              }}
            >
              <TouchableOpacity
                onPress={onClose}
                style={{
                  backgroundColor: 'rgba(0,0,0,0.7)',
                  padding: 12,
                  borderRadius: 25,
                  borderWidth: 1,
                  borderColor: 'rgba(255,255,255,0.3)',
                }}
              >
                <Feather name="x" size={20} color="white" />
              </TouchableOpacity>

              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: '600',
                textShadowColor: 'rgba(0,0,0,0.8)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 3,
              }}>
                Profile Photo
              </Text>

              <View style={{ width: 44 }} />
            </View>
          )}

          {/* Image Container */}
          <ScrollView
            contentContainerStyle={{
              flex: 1,
              justifyContent: 'center',
              alignItems: 'center',
            }}
            maximumZoomScale={3}
            minimumZoomScale={1}
            showsHorizontalScrollIndicator={false}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              activeOpacity={1}
              onPress={toggleControls}
              style={{
                width: screenWidth * 0.9,
                height: screenWidth * 0.9,
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <Image
                source={{ uri: imageUri }}
                style={{
                  width: screenWidth * 0.8,
                  height: screenWidth * 0.8,
                  borderRadius: (screenWidth * 0.8) / 2,
                  borderWidth: 3,
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
                resizeMode="cover"
              />
            </TouchableOpacity>
          </ScrollView>

          {/* Bottom Actions */}
          {showControls && showActions && (
            <View
              style={{
                position: 'absolute',
                bottom: 40,
                left: 0,
                right: 0,
                paddingHorizontal: 20,
                zIndex: 10,
              }}
            >
              <View style={{
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 20,
              }}>
                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    setTimeout(() => onReplacePhoto(), 300);
                  }}
                  style={{
                    backgroundColor: 'rgba(59, 130, 246, 0.9)',
                    paddingHorizontal: 24,
                    paddingVertical: 12,
                    borderRadius: 25,
                    flexDirection: 'row',
                    alignItems: 'center',
                    borderWidth: 1,
                    borderColor: 'rgba(255,255,255,0.3)',
                  }}
                >
                  <Ionicons name="camera" size={18} color="white" />
                  <Text style={{
                    color: 'white',
                    marginLeft: 8,
                    fontWeight: '600',
                  }}>
                    Replace Photo
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Gesture Hint */}
              <Text style={{
                color: 'rgba(255,255,255,0.7)',
                fontSize: 12,
                textAlign: 'center',
                marginTop: 16,
                textShadowColor: 'rgba(0,0,0,0.8)',
                textShadowOffset: { width: 0, height: 1 },
                textShadowRadius: 2,
              }}>
                Pinch to zoom • Tap to hide controls • Tap X to close
              </Text>
            </View>
          )}
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default PhotoViewModal;
