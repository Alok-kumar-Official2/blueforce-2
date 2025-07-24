import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '../../contexts/AuthContext';

const CustomHeader = ({ title = "Blueforce", showLogout = true }) => {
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
    <SafeAreaView edges={['top']} className="bg-white">
      <View className="flex-row items-center justify-between px-4 py-3 bg-white shadow mb-3">
        {/* Left icon with initial */}
        <View className="flex-row items-center">
          <View className="bg-blue-600 w-8 h-8 rounded-full items-center justify-center mr-2">
            <Text className="text-white font-bold text-sm">B</Text>
          </View>
          <Text className="font-semibold text-lg text-gray-900">{title}</Text>
        </View>

        {/* Right action (optional) */}
        {showLogout && (
          <TouchableOpacity onPress={handleLogout} disabled={loggingOut}>
            {loggingOut ? (
              <ActivityIndicator size="small" color="#444" />
            ) : (
              <Ionicons name="log-out-outline" size={20} color="#444" />
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

export default CustomHeader;