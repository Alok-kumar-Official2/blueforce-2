import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../../constant/colors';
import { useAuth } from '../../contexts/AuthContext';
import BFLogo from '../common/BFLogo';

const CustomHeader = ({ title = "BLUEFORCE CERTIFIED", showLogout = false, onSettingsPress }) => {
  const { logout, userType } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setLoggingOut(false);
    }
  };

  const handleLogoPress = () => {
    // Navigate to Home tab based on user type
    if (userType === 'employer') {
      router.push('/employer/Home');
    } else {
      router.push('/(tabs)/Home');
    }
  };

  return (
    <SafeAreaView edges={['top']} style={{ backgroundColor: COLORS.background.card }}>
      <View 
        style={{ 
          backgroundColor: COLORS.background.card,
          borderBottomColor: COLORS.border.light 
        }}
        className="flex-row items-center justify-between px-4 py-1 shadow-sm border-b"
      >
        {/* Left - BlueForce Logo and Name */}
        <TouchableOpacity 
          className="flex-row items-center flex-1"
          onPress={handleLogoPress}
          activeOpacity={0.7}
        >
          <Text 
            style={{ color: COLORS.text.primary }} 
            className="font-semibold text-lg "
            numberOfLines={1}
          >
            BLUEFORCE
          </Text>
        </TouchableOpacity>

        {/* Right - Settings button for both user types */}
        <TouchableOpacity
          onPress={onSettingsPress}
          style={{ padding: 5 }}
          activeOpacity={0.7}
        >
          <MaterialIcons name="settings" size={20} color={COLORS.text.primary} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default CustomHeader;