/**
 * @component AdminNavigator
 * @description Tab navigator for users with the 'admin' role, using dynamic theming via ThemeContext.
 * @author kagiso
 * @version 1.2.0
 */
// src/navigation/AdminNavigator.tsx

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AdminTabParamList } from '../types/Navigation';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import ProfileScreen from '../screens/shared/ProfileScreen';
import Icon from 'react-native-vector-icons/Ionicons'; // Ionicons for consistent iconography
import { useAppTheme } from '../theme/ThemeContext'; // Import theme hook

const Tab = createBottomTabNavigator<AdminTabParamList>();

export default function AdminNavigator(): JSX.Element {
  const { primaryColor } = useAppTheme(); // Get current theme color from context

  console.log('[Navigation] Rendering AdminNavigator with theme color:', primaryColor);

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: primaryColor, // Dynamic primary color for header
        },
        headerTintColor: '#ffffff', // White text/icons in header
        tabBarActiveTintColor: primaryColor, // Dynamic active tab color
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: {
          backgroundColor: '#f5f5f5', // Neutral tab background
        },
      }}
    >
      <Tab.Screen 
        name="AdminDashboard" 
        component={AdminDashboardScreen}
        options={{
          title: 'Admin Dashboard',
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => (
            <Icon name="speedometer-outline" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          title: 'User Profile',
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <Icon name="person-outline" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
