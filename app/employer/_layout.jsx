import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS } from '../../constant/colors';
import CustomHeader from '../../src/components/layout/CustomHeader';
import { useAuth } from '../../src/contexts/AuthContext';

const EmployerTabLayout = () => {
    const { userType } = useAuth();
    const router = useRouter();
    const insets = useSafeAreaInsets();

    // 🔥 CRITICAL: Redirect if not an employer
    useEffect(() => {
        if (userType && userType !== 'employer') {
            
            router.replace('/');
        }
    }, [userType, router]);

    return (
        <Tabs screenOptions={{
            headerShown: true,
            header: () => <CustomHeader />,
            tabBarActiveTintColor: COLORS.text.primary, // Black for active
            tabBarInActiveTintColor: COLORS.text.secondary, // Gray for inactive
             tabBarStyle: {
          backgroundColor: COLORS.background.primary, // White background
          paddingBottom: Math.max(insets.bottom, 10),
          height: 70 + insets.bottom,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "600", color: COLORS.text.primary },

        }} >
            <Tabs.Screen name='Home' options={{ title: "Home" ,   tabBarIcon: ({ color }) => (
            <Ionicons name="home"    size={24} color={color} />
          ),}  } />
            <Tabs.Screen name='Search' options={{ title: "Search" ,tabBarIcon: ({ color }) => (
            <Ionicons name="search" size={24} color={color} />
          ) }} />
            <Tabs.Screen name='Jobs' options={{ title: "Jobs",  tabBarIcon: ({ color }) => (
            <Ionicons name="briefcase" size={24} color={color} />
          ) }}  />
            <Tabs.Screen name='Messages' options={{ title: "Messages",  tabBarIcon: ({ color }) => (
            <AntDesign name="message1" size={24} color={color} />
          ) }}  />
            <Tabs.Screen name='Profile' options={{ title: "Profile",  tabBarIcon: ({ color }) => (
          <Ionicons name="person-sharp" size={24} color={color} />
          ) }} />

        </Tabs>
    );
};

export default EmployerTabLayout;
