import { Feather, Ionicons } from '@expo/vector-icons';
import {
    Modal,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const PhotoActionsModal = ({
  visible,
  onClose,
  onTakePhoto,
  onChooseFromLibrary,
  onViewPhoto,
  hasPhoto = false
}) => {
  const handleAction = (action) => {
    onClose();
    setTimeout(() => {
      action();
    }, 300);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <SafeAreaView style={{ flex: 1 }} edges={['bottom']}>
        <View style={{ flex: 1 }}>
          {/* Backdrop */}
          <View
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0,0,0,0.5)',
            }}
          >
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={onClose}
              activeOpacity={1}
            />
          </View>

          {/* Modal Content */}
          <View
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'white',
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              paddingBottom: 20,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -2 },
              shadowOpacity: 0.25,
              shadowRadius: 10,
              elevation: 10,
            }}
          >
            {/* Handle Bar */}
            <View style={{
              width: 40,
              height: 4,
              backgroundColor: '#E5E7EB',
              borderRadius: 2,
              alignSelf: 'center',
              marginTop: 12,
              marginBottom: 20,
            }} />

            {/* Title */}
            <View style={{
              paddingHorizontal: 20,
              marginBottom: 20,
            }}>
              <Text style={{
                fontSize: 20,
                fontWeight: '600',
                color: '#1F2937',
                textAlign: 'center',
              }}>
                Profile Photo
              </Text>
              <Text style={{
                fontSize: 14,
                color: '#6B7280',
                textAlign: 'center',
                marginTop: 4,
              }}>
                Choose how you'd like to update your photo
              </Text>
            </View>

            {/* Actions */}
            <View style={{ paddingHorizontal: 20, gap: 12 }}>
              {/* View Photo (only if photo exists) */}
              {hasPhoto && (
                <TouchableOpacity
                  onPress={() => handleAction(onViewPhoto)}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    backgroundColor: '#F3F4F6',
                    paddingVertical: 16,
                    paddingHorizontal: 20,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: '#E5E7EB',
                  }}
                >
                  <View style={{
                    backgroundColor: '#6B7280',
                    padding: 8,
                    borderRadius: 8,
                    marginRight: 16,
                  }}>
                    <Ionicons name="eye" size={20} color="white" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: 16,
                      fontWeight: '600',
                      color: '#1F2937',
                    }}>
                      View Photo
                    </Text>
                    <Text style={{
                      fontSize: 14,
                      color: '#6B7280',
                      marginTop: 2,
                    }}>
                      See your current profile photo
                    </Text>
                  </View>
                  <Feather name="chevron-right" size={20} color="#9CA3AF" />
                </TouchableOpacity>
              )}

              {/* Take Photo */}
              <TouchableOpacity
                onPress={() => handleAction(onTakePhoto)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#EFF6FF',
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#DBEAFE',
                }}
              >
                <View style={{
                  backgroundColor: '#3B82F6',
                  padding: 8,
                  borderRadius: 8,
                  marginRight: 16,
                }}>
                  <Ionicons name="camera" size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: '#1F2937',
                  }}>
                    Take Photo
                  </Text>
                  <Text style={{
                    fontSize: 14,
                    color: '#6B7280',
                    marginTop: 2,
                  }}>
                    Use your camera to take a new photo
                  </Text>
                </View>
                <Feather name="chevron-right" size={20} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Choose from Library */}
              <TouchableOpacity
                onPress={() => handleAction(onChooseFromLibrary)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  backgroundColor: '#F0FDF4',
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#DCFCE7',
                }}
              >
                <View style={{
                  backgroundColor: '#10B981',
                  padding: 8,
                  borderRadius: 8,
                  marginRight: 16,
                }}>
                  <Ionicons name="images" size={20} color="white" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{
                    fontSize: 16,
                    fontWeight: '600',
                    color: '#1F2937',
                  }}>
                    Choose from Library
                  </Text>
                  <Text style={{
                    fontSize: 14,
                    color: '#6B7280',
                    marginTop: 2,
                  }}>
                    Select a photo from your gallery
                  </Text>
                </View>
                <Feather name="chevron-right" size={20} color="#9CA3AF" />
              </TouchableOpacity>

              {/* Cancel */}
              <TouchableOpacity
                onPress={onClose}
                style={{
                  backgroundColor: '#FEF2F2',
                  paddingVertical: 16,
                  paddingHorizontal: 20,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: '#FECACA',
                  marginTop: 8,
                }}
              >
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: '#DC2626',
                  textAlign: 'center',
                }}>
                  Cancel
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
};

export default PhotoActionsModal;
