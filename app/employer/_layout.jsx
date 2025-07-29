import AntDesign from '@expo/vector-icons/AntDesign';
import Ionicons from "@expo/vector-icons/Ionicons";
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../assets/Colors';
import CustomHeader from '../../src/components/layout/CustomHeader';

const EmployerTabLayout = () => {
    const insets = useSafeAreaInsets();

    return (
        <Tabs screenOptions={{
            headerShown: true,
            header: () => <CustomHeader />,
            tabBarActiveTintColor: Colors.PRIMARY,
            tabBarInActiveTintColor: Colors.dark.text,
             tabBarStyle: {
        //   backgroundColor: Colors.SECONDARY,
          paddingBottom: Math.max(insets.bottom, 10),
          height: 70 + insets.bottom,
        },
        tabBarLabelStyle: { fontSize: 12, fontWeight: "bold" },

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
