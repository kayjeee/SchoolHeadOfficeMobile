/**
 * @component AdminNavigator
 * @description Tab navigator for users with the 'admin' role, using dynamic theming via ThemeContext.
 *              Combines existing tabs with new 4-tab structure.
 * @author kagiso
 * @version 1.3.0
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppTheme } from '../../theme/ThemeContext';

// Your existing screens
import AdminDashboardScreen from '../../screens/admin/AdminDashboardScreen';
import ProfileScreen from '../../screens/admin/onboarding/SchoolProfileScreen';

// New tab navigators (make sure these are implemented)
import HomeTabNavigator from '../../navigation/adminDashboard/HomeTabNavigator';
import CommunicationTabNavigator from '../../navigation/adminDashboard/CommunicationTabNavigator';
import LearnTabNavigator from '../../navigation/adminDashboard/LearnTabNavigator';
import AdminTabNavigator from '../../navigation/adminDashboard/AdminTabNavigator';

const Tab = createBottomTabNavigator();

export default function AdminNavigator(): JSX.Element {
  const { primaryColor } = useAppTheme();

  console.log('[Navigation] Rendering AdminNavigator with theme color:', primaryColor);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false, // Hide header for all tabs, customize in nested navigators if needed
        tabBarActiveTintColor: primaryColor,
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#f5f5f5',
        },
        tabBarIcon: ({ color, size }) => {
          let iconName = 'apps-outline';

          switch (route.name) {
            case 'Home':
              iconName = 'home-outline';
              break;
            case 'Communication':
              iconName = 'chatbubble-ellipses-outline';
              break;
            case 'Learn':
              iconName = 'school-outline';
              break;
            case 'Admin':
              iconName = 'settings-outline';
              break;
            case 'AdminDashboard':
              iconName = 'speedometer-outline';
              break;
            case 'Profile':
              iconName = 'person-outline';
              break;
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      {/* New 4-tab structure */}
      <Tab.Screen name="Home" component={HomeTabNavigator} />
      <Tab.Screen name="Communication" component={CommunicationTabNavigator} />
      <Tab.Screen name="Learn" component={LearnTabNavigator} />
      <Tab.Screen name="Admin" component={AdminTabNavigator} />

      {/* Your existing tabs */}
      <Tab.Screen
        name="AdminDashboard"
        component={AdminDashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          headerShown: true,
          headerStyle: { backgroundColor: primaryColor },
          headerTintColor: '#fff',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          headerShown: true,
          headerStyle: { backgroundColor: primaryColor },
          headerTintColor: '#fff',
        }}
      />
    </Tab.Navigator>
  );
}
