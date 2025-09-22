import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../../../constant/colors';
import { useAuth } from '../../contexts/AuthContext';
import BFLogo from '../common/BFLogo';

const CustomHeader = ({ title = "BLUEFORCE CERTIFIED", showLogout = false }) => {
  const { logout } = useAuth();
  const [loggingOut, setLoggingOut] = useState(false);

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
        <View className="flex-row items-center flex-1">
          <BFLogo size="small" />
          <Text 
            style={{ color: COLORS.text.primary }} 
            className="font-semibold text-lg"
            numberOfLines={1}
          >
            BLUEFORCE
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default CustomHeader;